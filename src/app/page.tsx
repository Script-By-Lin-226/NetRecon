"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Activity, ShieldAlert, Wifi, TerminalSquare, Power, Settings2, Play, RefreshCw, XCircle, Search, Compass } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tools' | 'discovery' | 'nmap' | 'wifi'>('dashboard');
  
  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert color="var(--accent-primary)" size={32} />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0, letterSpacing: '2px', textTransform: 'uppercase' }} className="text-gradient">
            [ NET_RECON_PRO v2.0 ]
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className="badge-active"></span>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>SYS: SEC_OPS_ACTIVE</span>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '1.5rem', flex: 1 }}>
        {/* Sidebar */}
        <div style={{ width: '240px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button 
            className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('dashboard')}
          >
            <Activity size={18} /> ./SYS_DASHBOARD
          </button>
          <button 
            className={`btn ${activeTab === 'tools' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('tools')}
          >
            <Compass size={18} /> ./NET_TOOLS
          </button>
          <button 
            className={`btn ${activeTab === 'discovery' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('discovery')}
          >
            <Search size={18} /> ./IP_CHECKER
          </button>
          <button 
            className={`btn ${activeTab === 'nmap' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('nmap')}
          >
            <TerminalSquare size={18} /> ./NMAP_SCANNER
          </button>
          <button 
            className={`btn ${activeTab === 'wifi' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('wifi')}
          >
            <Wifi size={18} /> ./WIFI_SCANNER
          </button>
        </div>

        {/* Main Content Area */}
        <div className="glass-panel" style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'tools' && <NetworkTools />}
          {activeTab === 'discovery' && <DiscoveryScanner />}
          {activeTab === 'nmap' && <NmapScanner />}
          {activeTab === 'wifi' && <WifiMonitor />}
        </div>
      </div>
    </div>
  );
}

// ==============
// Dashboard Visualization
// ==============
function DashboardView() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    // Generate initial flat line data buffer
    const now = new Date();
    const initialData = Array.from({length: 20}).map((_, i) => ({
      time: new Date(now.getTime() - (20 - i) * 1000).toLocaleTimeString([], {hour12: false}),
      rx: 0,
      tx: 0
    }));
    setData(initialData);

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/traffic');
        const stats = await res.json();
        
        setData(prev => {
          const newData = [...prev.slice(1)];
          newData.push({
            time: stats.timestamp,
            rx: stats.rx,
            tx: stats.tx
          });
          return newData;
        });
      } catch (err) {
        // Silently fail on network error and just push 0s to keep animation flowing
        setData(prev => {
          const newData = [...prev.slice(1)];
          newData.push({
            time: new Date().toLocaleTimeString([], {hour12: false}),
            rx: 0,
            tx: 0
          });
          return newData;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>root@recon:~# ./status_and_metrics</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent-primary)' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>TARGETS_ALIVE (ARP)</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>24</p>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>DROPPED_PACKETS (FW)</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--danger)' }}>1,032</p>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid var(--accent-primary)' }}>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>SYS_LOAD</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>12%</p>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', textTransform: 'uppercase' }}>LIVE_TX_RX_METRICS (KB/s)</h3>
        <div className="glass-panel" style={{ flex: 1, padding: '1rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#003300" />
              <XAxis dataKey="time" stroke="#00aa00" tick={{fontSize: 12}} />
              <YAxis stroke="#00aa00" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#000', border: '1px solid #00ff00', color: '#00ff00' }} 
                itemStyle={{ color: '#00ff00' }}
              />
              <Line type="monotone" dataKey="rx" name="Download (RX) KB/s" stroke="#00ff00" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="tx" name="Upload (TX) KB/s" stroke="#ff3366" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ==============
// Ping / Trace / DNS Tools
// ==============
function NetworkTools() {
  const [target, setTarget] = useState('8.8.8.8');
  const [action, setAction] = useState('ping');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const executeTool = async () => {
    if (!target) return;
    setRunning(true);
    setOutput('');

    try {
      const response = await fetch('/api/tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, target }),
      });

      if (action === 'dns') {
        const json = await response.json();
        setOutput(JSON.stringify(json, null, 2));
        setRunning(false);
        return;
      }

      if (!response.body) throw new Error('No stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setOutput((prev) => prev + decoder.decode(value));
        if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }
    } catch (err: any) {
      setOutput(`Error: ${err.message}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>root@recon:~# net_toolkit</h2>
      
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>IP or Domain Host</label>
            <input 
              type="text" className="input" value={target} 
              onChange={(e) => setTarget(e.target.value)} placeholder="google.com"
            />
          </div>
          <div style={{ width: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Tool Mode</label>
            <select className="input" value={action} onChange={(e) => setAction(e.target.value)}>
              <option value="ping">Ping (ICMP)</option>
              <option value="traceroute">Traceroute</option>
              <option value="dns">DNS Records Lookup</option>
            </select>
          </div>
          <div>
            <button className="btn btn-primary" onClick={executeTool} disabled={running}>
              {running ? <RefreshCw className="badge-active" size={18} /> : <Play size={18} />} 
              {running ? 'EXECUTING...' : 'EXEC_TOOL'}
            </button>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.1rem' }}>Tool Output Screen</h3>
        <div className="terminal" ref={terminalRef} style={{ flex: 1, minHeight: '300px' }}>
          {output || 'Awaiting instruction...'}
        </div>
      </div>
    </div>
  );
}


// ==============
// Discovery Scanner (IP Checker)
// ==============
function DiscoveryScanner() {
  const [subnet, setSubnet] = useState('192.168.1.0/24');
  const [interfaceName, setInterfaceName] = useState('');
  const [output, setOutput] = useState('');
  const [scanning, setScanning] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const startScan = async () => {
    if (!subnet) return;
    setScanning(true);
    setOutput('');

    try {
      const response = await fetch('/api/discovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subnet, interfaceName }),
      });

      if (!response.body) throw new Error('No readable stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setOutput((prev) => prev + decoder.decode(value));
        if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }
    } catch (err: any) {
      setOutput(`Error: ${err.message}`);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>root@recon:~# ip_checker</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Target Subnet (CIDR)</label>
            <input type="text" className="input" value={subnet} onChange={(e) => setSubnet(e.target.value)} />
          </div>
          <div style={{ width: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Interface (Optional)</label>
            <input type="text" className="input" value={interfaceName} onChange={(e) => setInterfaceName(e.target.value)} placeholder="eth0" />
          </div>
          <div>
            <button className="btn btn-primary" onClick={startScan} disabled={scanning}>
              {scanning ? <RefreshCw className="badge-active" size={18} /> : <Search size={18} />} 
              {scanning ? 'SWEEPING...' : 'INIT_SWEEP'}
            </button>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.1rem' }}>Active Hosts Response</h3>
        <div className="terminal" ref={terminalRef} style={{ flex: 1, minHeight: '300px' }}>{output || 'Awaiting target...'}</div>
      </div>
    </div>
  );
}

// ==============
// Nmap Scanner
// ==============
function NmapScanner() {
  const [target, setTarget] = useState('127.0.0.1');
  const [scanType, setScanType] = useState('quick');
  const [output, setOutput] = useState('');
  const [scanning, setScanning] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const startScan = async () => {
    if (!target) return;
    setScanning(true);
    setOutput('');

    try {
      const response = await fetch('/api/nmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, scanType }),
      });

      if (!response.body) throw new Error('No stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setOutput((prev) => prev + decoder.decode(value));
        if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }
    } catch (err: any) {
      setOutput(`Error: ${err.message}`);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>root@recon:~# port_scanner</h2>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Target (IP or Domain)</label>
            <input type="text" className="input" value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
          <div style={{ width: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Scan Type</label>
            <select className="input" value={scanType} onChange={(e) => setScanType(e.target.value)}>
              <option value="quick">Quick Scan (-F)</option>
              <option value="detailed">Detailed (-A)</option>
              <option value="ping">Ping Sweep (-sn)</option>
            </select>
          </div>
          <div>
            <button className="btn btn-primary" onClick={startScan} disabled={scanning}>
              {scanning ? <RefreshCw className="badge-active" size={18} /> : <Play size={18} />} 
              {scanning ? 'SCANNING...' : 'EXECUTE'}
            </button>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.1rem' }}>Scan Output</h3>
        <div className="terminal" ref={terminalRef} style={{ flex: 1, minHeight: '300px' }}>{output || 'Awaiting target...'}</div>
      </div>
    </div>
  );
}

// ==============
// Wifi Monitor
// ==============
function WifiMonitor() {
  const [interfaceName, setInterfaceName] = useState('wlan0');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const runAirmon = async (action: string) => {
    setRunning(true);
    try {
      const response = await fetch('/api/airmon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, interfaceName }),
      });

      if (!response.body) throw new Error('No stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      setOutput(`> Initializing CMD:${action} on ${interfaceName}...\n`);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        setOutput((prev) => prev + decoder.decode(value));
        if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
      }
    } catch (err: any) {
      setOutput((prev) => prev + `\nError: ${err.message}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', textTransform: 'uppercase' }}>
        <span>root@recon:~# wifi_scanner_and_monitor</span>
        <span style={{ fontSize: '0.875rem', background: 'var(--bg-tertiary)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--accent-primary)', textTransform: 'none' }}>UID 0 [root] Required</span>
      </h2>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ width: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Wireless Interface</label>
            <input type="text" className="input" value={interfaceName} onChange={(e) => setInterfaceName(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary" onClick={() => runAirmon('check')} disabled={running}>
              <Settings2 size={18} /> CHK_CONF
            </button>
            <button className="btn btn-primary" onClick={() => runAirmon('start')} disabled={running}>
              <Power size={18} /> ENGAGE_MON
            </button>
            <button className="btn btn-danger" onClick={() => runAirmon('stop')} disabled={running}>
              <XCircle size={18} /> KILL_MON
            </button>
            <button className="btn btn-primary" style={{ background: '#004400', color: '#00ff00' }} onClick={() => runAirmon('scan_wifi')} disabled={running}>
              <Wifi size={18} /> SCAN_WIFI
            </button>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.1rem' }}>Terminal Output</h3>
        <div className="terminal" ref={terminalRef} style={{ flex: 1, minHeight: '300px' }}>{output || 'Ready for instruction...'}</div>
      </div>
    </div>
  );
}
