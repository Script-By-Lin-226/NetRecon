import { NextResponse } from 'next/server';
import { spawn } from 'child_process';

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
        try {
          // Using regular nmap ping sweep for network discovery.
          // This avoids needing root or raw socket privileges required by arp-scan if not configured,
          // but works similarly natively on Linux by sending ICMP and ARP requests.
          let args: string[] = ['-sn', subnet];
          
          if (interfaceName) {
            args.push('-e', interfaceName);
          }

          const nmapProcess = spawn('nmap', args);
          
          controller.enqueue(encoder.encode(`root@recon:~# nmap ${args.join(' ')}\n\n`));
          controller.enqueue(encoder.encode(`[+] Initiating host discovery sweep on ${subnet}...\n`));

          nmapProcess.stdout.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          nmapProcess.stderr.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          nmapProcess.on('close', (code) => {
            controller.enqueue(encoder.encode(`\n[+] Discovery complete. Process exited with code ${code}\n`));
            controller.close();
          });
          
          nmapProcess.on('error', (err) => {
            controller.enqueue(encoder.encode(`\n[!] Transport error. Make sure nmap is installed: ${err.message}\n`));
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
