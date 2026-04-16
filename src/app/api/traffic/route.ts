import { NextResponse } from 'next/server';
import si from 'systeminformation';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const defaultNet = await si.networkInterfaces('default');
    const netStats = await si.networkStats();
    
    // We grab the first interface stats or default if available.
    // systeminformation provides rx_sec and tx_sec which are bytes/sec.
    // Convert to KB/sec for the graph.
    
    if (netStats && netStats.length > 0) {
      // Prioritize an interface that has traffic, or just sum them.
      let rx_bytes = 0;
      let tx_bytes = 0;

      for (const iface of netStats) {
        if (iface.rx_sec > 0 || iface.tx_sec > 0 || iface.iface !== 'lo') {
             rx_bytes += iface.rx_sec || 0;
             tx_bytes += iface.tx_sec || 0;
        }
      }

      // Convert Bytes/sec to KB/sec
      const rx_kb = (rx_bytes / 1024).toFixed(2);
      const tx_kb = (tx_bytes / 1024).toFixed(2);

      return NextResponse.json({
        rx: parseFloat(rx_kb),
        tx: parseFloat(tx_kb),
        timestamp: new Date().toLocaleTimeString([], { hour12: false })
      });
    }

    return NextResponse.json({ rx: 0, tx: 0, timestamp: new Date().toLocaleTimeString([], { hour12: false }) });
  } catch (err: any) {
    return NextResponse.json({ error: 'Internal Server Error', details: err.message }, { status: 500 });
  }
}
