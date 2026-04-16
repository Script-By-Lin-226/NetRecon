import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import dns from 'dns/promises';
import { getCommand, getShellPrompt } from '@/lib/os-utils';

export async function POST(req: Request) {
  try {
    const { action, target } = await req.json();

    if (!target) {
      return NextResponse.json({ error: 'Target is required' }, { status: 400 });
    }

    // Basic validation to prevent command injection
    const isValidTarget = /^[a-zA-Z0-9.\-/]+$/.test(target);
    if (!isValidTarget) {
      return NextResponse.json({ error: 'Invalid target format' }, { status: 400 });
    }

    if (action === 'dns') {
      try {
        const records = await dns.resolveAny(target);
        return NextResponse.json({ success: true, data: records });
      } catch (e: any) {
         // ResolveAny doesn't work for everything everywhere. Fallback to basic.
         try {
           const ip = await dns.resolve(target);
           return NextResponse.json({ success: true, data: [{ type: 'A/AAAA', value: ip }] });
         } catch(e2: any) {
           return NextResponse.json({ error: `DNS Error: ${e.message}` }, { status: 500 });
         }
      }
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
          let toolCmd = '';
          let toolArgs: string[] = [];

          if (action === 'ping') {
            toolCmd = 'ping';
            toolArgs = ['-c', '4', target]; // 4 packets
          } else if (action === 'traceroute') {
            toolCmd = 'traceroute';
            toolArgs = [target];
          } else {
             safeClose();
             return;
          }

          const { cmd, args } = getCommand(toolCmd, toolArgs);
          const proc = spawn(cmd, args);
          
          safeEnqueue(`${getShellPrompt()} ${cmd} ${args.join(' ')}\n\n`);

          proc.stdout.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          proc.stderr.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          proc.on('close', (code) => {
            safeEnqueue(`\n[Process Exited: ${code}]\n`);
            safeClose();
          });
          
          proc.on('error', (err) => {
            safeEnqueue(`\n[Error]: ${err.message}\n`);
            safeClose();
          });

          return () => {
            if (proc) proc.kill('SIGTERM');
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
