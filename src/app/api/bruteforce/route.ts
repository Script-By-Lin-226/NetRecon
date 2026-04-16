import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { getCommand } from '@/lib/os-utils';

export async function POST(req: Request) {
  try {
    const { target, protocol, username, wordlist } = await req.json();

    if (!target || !protocol || !username) {
      return NextResponse.json({ error: 'Target, Protocol, and Username are required' }, { status: 400 });
    }

    // Basic validation to prevent command injection
    const safeRegex = /^[a-zA-Z0-9.-]+$/;
    if (!safeRegex.test(target) || !safeRegex.test(protocol) || !safeRegex.test(username)) {
      return NextResponse.json({ error: 'Invalid input format' }, { status: 400 });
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
          // hydra -l <user> -P <passlist> <target> <protocol>
          // Using a common wordlist location if not provided
          const passlist = wordlist || '/usr/share/wordlists/rockyou.txt';
          const hydraArgs = ['-l', username, '-P', passlist, target, protocol];
          
          const { cmd, args } = getCommand('hydra', hydraArgs);
          const proc = spawn(cmd, args);
          
          safeEnqueue(`[BRUTE] Starting Hydra on ${target} (${protocol})...\n`);
          safeEnqueue(`[BRUTE] Using username: ${username}\n`);
          safeEnqueue(`[BRUTE] wordlist: ${passlist}\n\n`);

          proc.stdout.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          proc.stderr.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          proc.on('close', (code) => {
            safeEnqueue(`\n[BRUTE] Execution finished (Code: ${code})\n`);
            safeClose();
          });
          
          proc.on('error', (err) => {
            safeEnqueue(`\nError starting Hydra: ${err.message}. Is it installed?\n`);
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
