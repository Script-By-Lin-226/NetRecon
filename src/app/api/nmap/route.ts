import { NextResponse } from 'next/server';
import { spawn } from 'child_process';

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
        try {
          const nmapProcess = spawn('sudo', ['nmap', ...nmapArgs]);
          
          controller.enqueue(encoder.encode(`Starting Nmap scan on ${target}...\n`));
          controller.enqueue(encoder.encode(`Command: nmap ${nmapArgs.join(' ')}\n\n`));

          nmapProcess.stdout.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          nmapProcess.stderr.on('data', (data) => {
            controller.enqueue(encoder.encode(`ERROR: ${data.toString()}`));
          });

          nmapProcess.on('close', (code) => {
            controller.enqueue(encoder.encode(`\nScan process exited with code ${code}\n`));
            controller.close();
          });
          
          nmapProcess.on('error', (err) => {
            controller.enqueue(encoder.encode(`\nError starting nmap (is it installed?): ${err.message}\n`));
            controller.close();
          });

          // Cleanup: Kill the process if the client cancels the stream
          return () => {
            if (nmapProcess) {
               nmapProcess.kill('SIGTERM');
            }
          };
        } catch (err: any) {
          controller.enqueue(encoder.encode(`Fatal Error: ${err.message}`));
          controller.close();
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
