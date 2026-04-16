import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import os from 'os';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, interfaceName, targetBssid, clientMac } = body;

    if (!action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 });
    }

    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Proceed directly with native execution assuming a Linux environment as requested by user.

          let cmd = 'airmon-ng';
          let args: string[] = [];
          
          if (action === 'scan_wifi') {
            cmd = 'airodump-ng';
            if (interfaceName) args.push(interfaceName);
          } else if (action === 'deauth') {
            cmd = 'aireplay-ng';
            args = ['--deauth', '0', '-a', targetBssid];
            if (clientMac) args.push('-c', clientMac);
            if (interfaceName) args.push(interfaceName);
          } else {
            args = [action];
            if (interfaceName) args.push(interfaceName);
          }

          const airProcess = spawn('sudo', [cmd, ...args]);
          
          controller.enqueue(encoder.encode(`Running: ${cmd} ${args.join(' ')}\n\n`));

          airProcess.stdout.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          airProcess.stderr.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          airProcess.on('close', (code) => {
            controller.enqueue(encoder.encode(`\nProcess exited with code ${code}\n`));
            controller.close();
          });
          
          airProcess.on('error', (err) => {
            controller.enqueue(encoder.encode(`\nError starting airmon-ng. Ensure aircrack-ng suite is installed: ${err.message}\n`));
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
