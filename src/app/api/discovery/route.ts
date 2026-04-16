import { NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { getCommand, getShellPrompt } from '@/lib/os-utils';

export async function POST(req: Request) {
  try {
    const { interfaceName, subnet } = await req.json();

    if (!subnet) {
      return NextResponse.json({ error: 'Subnet is required (e.g., 192.168.1.0/24)' }, { status: 400 });
    }

    // Basic validation for CIDR notation
    const isValidSubnet = /^([0-9]{1,3}\.){3}[0-9]{1,3}\/[0-9]{1,2}$/.test(subnet);
    if (!isValidSubnet) {
      return NextResponse.json({ error: 'Invalid subnet format. Use CIDR notation (e.g., 192.168.1.0/24)' }, { status: 400 });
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
          // Using regular nmap ping sweep for network discovery.
          // This avoids needing root or raw socket privileges required by arp-scan if not configured,
          // but works similarly natively on Linux by sending ICMP and ARP requests.
          let nmapArgs: string[] = ['-sn', subnet];
          
          if (interfaceName) {
            nmapArgs.push('-e', interfaceName);
          }

          const { cmd, args } = getCommand('nmap', nmapArgs);
          const nmapProcess = spawn(cmd, args);
          
          safeEnqueue(`${getShellPrompt()} ${cmd} ${args.join(' ')}\n\n`);
          safeEnqueue(`[+] Initiating host discovery sweep on ${subnet}...\n`);

          nmapProcess.stdout.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          nmapProcess.stderr.on('data', (data) => {
            safeEnqueue(data.toString());
          });

          nmapProcess.on('close', (code) => {
            safeEnqueue(`\n[+] Discovery complete. Process exited with code ${code}\n`);
            safeClose();
          });
          
          nmapProcess.on('error', (err) => {
            safeEnqueue(`\n[!] Transport error. Make sure nmap is installed: ${err.message}\n`);
            safeClose();
          });

          return () => {
             if (nmapProcess) nmapProcess.kill('SIGTERM');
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
