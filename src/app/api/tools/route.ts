import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import dns from 'dns/promises';

export async function POST(req: Request) {
  try {
    const { action, target } = await req.json();

    if (!target) {
      return NextResponse.json({ error: 'Target is required' }, { status: 400 });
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
        try {
          let cmd = '';
          let args: string[] = [];

          if (action === 'ping') {
            cmd = 'ping';
            args = ['-c', '4', target]; // 4 packets
          } else if (action === 'traceroute') {
            cmd = 'traceroute';
            args = [target];
          } else {
             controller.close();
             return;
          }

          const proc = spawn(cmd, args);
          
          controller.enqueue(encoder.encode(`root@recon:~# ${cmd} ${args.join(' ')}\n\n`));

          proc.stdout.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          proc.stderr.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          proc.on('close', (code) => {
            controller.enqueue(encoder.encode(`\n[Process Exited: ${code}]\n`));
            controller.close();
          });
          
          proc.on('error', (err) => {
            controller.enqueue(encoder.encode(`\n[Error]: ${err.message}\n`));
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
