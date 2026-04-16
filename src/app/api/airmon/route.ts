import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import os from 'os';
import { getCommand } from '@/lib/os-utils';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, interfaceName, targetBssid, clientMac } = body;

    if (!action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 });
    }

    // Basic validation to prevent command injection
    const ifaceRegex = /^[a-zA-Z0-9.\-_]+$/;
    const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
    
    if (interfaceName && !ifaceRegex.test(interfaceName)) {
      return NextResponse.json({ error: 'Invalid interface format' }, { status: 400 });
    }
    if (targetBssid && !macRegex.test(targetBssid)) {
      return NextResponse.json({ error: 'Invalid BSSID format' }, { status: 400 });
    }
    if (clientMac && !macRegex.test(clientMac)) {
      return NextResponse.json({ error: 'Invalid Client MAC format' }, { status: 400 });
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
          let toolCmd = 'airmon-ng';
          let toolArgs: string[] = [];
          
          if (action === 'scan_wifi') {
            toolCmd = 'airodump-ng';
            if (interfaceName) toolArgs.push(interfaceName);
          } else if (action === 'deauth') {
            toolCmd = 'aireplay-ng';
            toolArgs = ['--deauth', '0', '-a', targetBssid];
            if (clientMac) toolArgs.push('-c', clientMac);
            if (interfaceName) toolArgs.push(interfaceName);
          } else {
            toolArgs = [action];
            if (interfaceName) toolArgs.push(interfaceName);
          }

          const { cmd, args } = getCommand(toolCmd, toolArgs);
          const airProcess = spawn(cmd, args);
          
          safeEnqueue(`Running: ${cmd} ${args.join(' ')}\n\n`);

          airProcess.stdout.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          airProcess.stderr.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          airProcess.on('close', (code) => {
            safeEnqueue(`\nProcess exited with code ${code}\n`);
            safeClose();
          });
          
          airProcess.on('error', (err) => {
            safeEnqueue(`\nError starting airmon-ng. Ensure aircrack-ng suite is installed: ${err.message}\n`);
            safeClose();
          });

          return () => {
            if (airProcess) airProcess.kill('SIGTERM');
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
