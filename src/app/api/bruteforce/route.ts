import { NextResponse } from 'next/server';
import { spawn } from 'child_process';

export async function POST(req: Request) {
  try {
    const { target, protocol, username, wordlist } = await req.json();

    if (!target || !protocol || !username) {
      return NextResponse.json({ error: 'Target, Protocol, and Username are required' }, { status: 400 });
    }

    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // hydra -l <user> -P <passlist> <target> <protocol>
          // Using a common wordlist location if not provided
          const passlist = wordlist || '/usr/share/wordlists/rockyou.txt';
          const args = ['-l', username, '-P', passlist, target, protocol];
          
          const proc = spawn('sudo', ['hydra', ...args]);
          
          controller.enqueue(encoder.encode(`[BRUTE] Starting Hydra on ${target} (${protocol})...\n`));
          controller.enqueue(encoder.encode(`[BRUTE] Using username: ${username}\n`));
          controller.enqueue(encoder.encode(`[BRUTE] wordlist: ${passlist}\n\n`));

          proc.stdout.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          proc.stderr.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          proc.on('close', (code) => {
            controller.enqueue(encoder.encode(`\n[BRUTE] Execution finished (Code: ${code})\n`));
            controller.close();
          });
          
          proc.on('error', (err) => {
            controller.enqueue(encoder.encode(`\nError starting Hydra: ${err.message}. Is it installed?\n`));
            controller.close();
          });

        } catch (err: any) {
          controller.enqueue(encoder.encode(`Fatal Error: ${err.message}`));
          controller.close();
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
