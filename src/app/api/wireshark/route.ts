import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { getCommand } from '@/lib/os-utils';

export async function POST(req: Request) {
  try {
    const { interfaceName, filter, count } = await req.json();

    // Basic validation to prevent command injection
    const ifaceRegex = /^[a-zA-Z0-9.\-_]+$/;
    if (interfaceName && !ifaceRegex.test(interfaceName)) {
      return NextResponse.json({ error: 'Invalid interface format' }, { status: 400 });
    }

    // BPF filters can be complex, but we can at least block dangerous characters
    if (filter && /[;&|`$<>!]/.test(filter)) {
      return NextResponse.json({ error: 'Invalid filter format (special characters not allowed)' }, { status: 400 });
    }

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
          // tshark -i <interface> -f <filter> -c <count> -V (for verbose)
          // Using -l for line-buffered output to ensure real-time streaming
          let tsharkArgs = ['-l'];
          
          if (interfaceName) {
            tsharkArgs.push('-i', interfaceName);
          }
          
          if (filter) {
            tsharkArgs.push('-f', filter);
          }
          
          if (count && parseInt(count) > 0) {
            tsharkArgs.push('-c', count);
          }

          // Limit output for performance in a web terminal
          // Use -T fields and -e options if we wanted structured data, 
          // but for "monitoring" a text stream is usually what's expected in a terminal UI.
          
          const { cmd, args } = getCommand('tshark', tsharkArgs);
          const tsharkProcess = spawn(cmd, args);
          
          safeEnqueue(`Starting TShark monitoring on ${interfaceName || 'default interface'}...\n`);
          safeEnqueue(`Command: ${cmd} ${args.join(' ')}\n\n`);

          tsharkProcess.stdout.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          tsharkProcess.stderr.on('data', (data) => {
            safeEnqueue(`[INFO/ERR]: ${data.toString()}`);
          });

          tsharkProcess.on('close', (code) => {
            safeEnqueue(`\nTShark process stopped (Code: ${code})\n`);
            safeClose();
          });
          
          tsharkProcess.on('error', (err) => {
            safeEnqueue(`\nError starting TShark: ${err.message}. Is Wireshark/TShark installed?\n`);
            safeClose();
          });

          // Cleanup on stream close
          return () => {
            if (tsharkProcess) tsharkProcess.kill('SIGTERM');
            safeClose();
          };

        } catch (err: any) {
          safeEnqueue(`Fatal Error: ${err.message}`);
          safeClose();
        }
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
