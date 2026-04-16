import { NextResponse } from 'next/server';
import { spawn } from 'child_process';

export async function POST(req: Request) {
  try {
    const { interfaceName, filter, count } = await req.json();

    const encoder = new TextEncoder();
    
    const stream = new ReadableStream({
      async start(controller) {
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
          
          const tsharkProcess = spawn('sudo', ['tshark', ...tsharkArgs]);
          
          controller.enqueue(encoder.encode(`Starting TShark monitoring on ${interfaceName || 'default interface'}...\n`));
          controller.enqueue(encoder.encode(`Command: tshark ${tsharkArgs.join(' ')}\n\n`));

          tsharkProcess.stdout.on('data', (data) => {
            controller.enqueue(encoder.encode(data.toString()));
          });

          tsharkProcess.stderr.on('data', (data) => {
            controller.enqueue(encoder.encode(`[INFO/ERR]: ${data.toString()}`));
          });

          tsharkProcess.on('close', (code) => {
            controller.enqueue(encoder.encode(`\nTShark process stopped (Code: ${code})\n`));
            controller.close();
          });
          
          tsharkProcess.on('error', (err) => {
            controller.enqueue(encoder.encode(`\nError starting TShark: ${err.message}. Is Wireshark/TShark installed?\n`));
            controller.close();
          });

          // Cleanup on stream close
          // Note: In real scenarios, you'd need a way to kill the process if the client disconnects.
          // This is a simplified implementation.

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
