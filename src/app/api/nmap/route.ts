import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { getCommand } from '@/lib/os-utils';

const activeScans = new Map<string, string>(); // Keep track of latest output just for demo, though Streaming is better.

export async function POST(req: Request) {
  try {
    const { target, scanType } = await req.json();

    if (!target) {
      return NextResponse.json({ error: 'Target is required' }, { status: 400 });
    }

    // Basic validation to prevent command injection
    // Allow basic domains and IP addresses (IPv4 and IPv6-ish)
    const isValidTarget = /^[a-zA-Z0-9.-]+$/.test(target);
    if (!isValidTarget) {
      return NextResponse.json({ error: 'Invalid target format' }, { status: 400 });
    }

    let nmapArgs: string[] = [];

    switch (scanType) {
      case 'quick':
        nmapArgs = ['-T4', '-F', target]; // Fast scan
        break;
      case 'detailed':
        nmapArgs = ['-A', '-T4', target]; // Aggressive OS and service detection
        break;
      case 'ping':
        nmapArgs = ['-sn', target]; // Ping sweep
        break;
      case 'vuln':
        nmapArgs = ['-sV', '--script', 'vuln', target]; // Vulnerability scan
        break;
      default:
        nmapArgs = [target];
    }

    // Since we're in Next.js API routes, streaming the response directly is the best way to handle long-running nmap.
    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
      async start(controller) {
        let isActive = true;

        const safeEnqueue = (msg: string) => {
          if (isActive) {
            try {
              controller.enqueue(encoder.encode(msg));
            } catch (e) {
              isActive = false;
            }
          }
        };

        const safeClose = () => {
          if (isActive) {
            isActive = false;
            try {
              controller.close();
            } catch (e) {}
          }
        };

        try {
          const { cmd, args } = getCommand('nmap', nmapArgs);
          const nmapProcess = spawn(cmd, args);
          
          safeEnqueue(`Starting Nmap scan on ${target}...\n`);
          safeEnqueue(`Command: ${cmd} ${args.join(' ')}\n\n`);

          nmapProcess.stdout.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          nmapProcess.stderr.on('data', (data) => {
            safeEnqueue(`ERROR: ${data.toString()}`);
          });

          nmapProcess.on('close', (code) => {
            safeEnqueue(`\nScan process exited with code ${code}\n`);
            safeClose();
          });
          
          nmapProcess.on('error', (err) => {
            safeEnqueue(`\nError starting nmap (is it installed?): ${err.message}\n`);
            safeClose();
          });

          // Cleanup: Kill the process if the client cancels the stream
          return () => {
            if (nmapProcess) {
               nmapProcess.kill('SIGTERM');
            }
            safeClose();
          };
        } catch (err: any) {
          safeEnqueue(`Fatal Error: ${err.message}`);
          safeClose();
        }
      },
      cancel() {
        // Handle explicit client cancellation
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    });

  } catch (err: any) {
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}
