"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Activity, ShieldAlert, Wifi, TerminalSquare, Power, Settings2, Play, RefreshCw, XCircle, Search, Compass } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tools' | 'discovery' | 'nmap' | 'wifi' | 'wireshark' | 'exploit'>('dashboard');
  const [systemInfo, setSystemInfo] = useState<{os: string, prompt: string, hostname: string} | null>(null);

  useEffect(() => {
    fetch('/api/system')
      .then(res => res.json())
      .then(data => setSystemInfo(data))
      .catch(err => console.error("Failed to fetch system info", err));
  }, []);
  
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
          <span className="badge-active" style={{ background: systemInfo?.os === 'windows' ? '#00adef' : (systemInfo?.os === 'macos' ? '#ffffff' : 'var(--accent-primary)') }}></span>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            SYS: {systemInfo?.os?.toUpperCase() || 'UNKNOWN'}_SEC_OPS_ACTIVE
          </span>
        </div>
      </header>

      <div className="main-layout" style={{ display: 'flex', gap: '1.5rem', flex: 1 }}>
        {/* Sidebar */}
        <div className="sidebar" style={{ width: '240px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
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
            <TerminalSquare size={18} /> ./PORT_SCANNER
          </button>
          <button 
            className={`btn ${activeTab === 'wifi' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('wifi')}
          >
            <Wifi size={18} /> ./WIFI_SCANNER
          </button>
          <button 
            className={`btn ${activeTab === 'wireshark' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => setActiveTab('wireshark')}
          >
            <Activity size={18} /> ./PKT_MONITOR
          </button>
          <div style={{ margin: '0.5rem 0', height: '1px', background: 'var(--border-color)' }}></div>
          <button 
            className={`btn ${activeTab === 'exploit' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start', color: 'var(--danger)', borderColor: activeTab === 'exploit' ? 'var(--danger)' : 'var(--border-color)' }}
            onClick={() => setActiveTab('exploit')}
          >
            <ShieldAlert size={18} /> ./EXPLOIT_LAB
          </button>
        </div>

        {/* Main Content Area */}
          <div style={{ flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', overflow: 'auto', position: 'relative' }}>
             {activeTab === 'dashboard' && <DashboardView systemInfo={systemInfo} />}
             {activeTab === 'tools' && <NetworkTools systemInfo={systemInfo} />}
             {activeTab === 'discovery' && <DiscoveryScanner systemInfo={systemInfo} />}
             {activeTab === 'nmap' && <NmapScanner systemInfo={systemInfo} />}
             {activeTab === 'wifi' && <WifiMonitor systemInfo={systemInfo} />}
             {activeTab === 'wireshark' && <WiresharkMonitor systemInfo={systemInfo} />}
             {activeTab === 'exploit' && <ExploitationLab systemInfo={systemInfo} />}
          </div>
      </div>
    </div>
  );
}

// ==============
// Dashboard Visualization
// ==============
function DashboardView({ systemInfo }: { systemInfo: any }) {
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
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>
        {systemInfo?.prompt || 'root@recon:~#'} ./status_and_metrics
      </h2>
      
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
        <div className="glass-panel" style={{ flex: 1, padding: '1rem', minHeight: '300px' }}>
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
function NetworkTools({ systemInfo }: { systemInfo: any }) {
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
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>
        {systemInfo?.prompt || 'root@recon:~#'} net_toolkit
      </h2>
      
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
function DiscoveryScanner({ systemInfo }: { systemInfo: any }) {
  const [subnet, setSubnet] = useState('192.168.1.0/24');
  const [interfaceName, setInterfaceName] = useState('');
  const [output, setOutput] = useState('');
  const [scanning, setScanning] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  const startScan = async () => {
    if (!subnet) return;
    setScanning(true);
    setOutput('');
    
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/discovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subnet, interfaceName }),
        signal: abortControllerRef.current.signal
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
    } finally {
      setScanning(false);
      abortControllerRef.current = null;
    }
  };

  const stopScan = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setOutput(prev => prev + '\n[SYSTEM] Execution halted by user.\n');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>
        {systemInfo?.prompt || 'root@recon:~#'} ip_checker
      </h2>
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
            {scanning ? (
              <button className="btn btn-danger" onClick={stopScan}>
                <XCircle size={18} /> STOP_SWEEP
              </button>
            ) : (
              <button className="btn btn-primary" onClick={startScan}>
                <Search size={18} /> INIT_SWEEP
              </button>
            )}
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
function NmapScanner({ systemInfo }: { systemInfo: any }) {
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
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>
        {systemInfo?.prompt || 'root@recon:~#'} port_scanner
      </h2>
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
              <option value="vuln">VULN_SCAN (NSE Scripts)</option>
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
function WifiMonitor({ systemInfo }: { systemInfo: any }) {
  const [interfaceName, setInterfaceName] = useState(
    systemInfo?.os === 'windows' ? 'Wi-Fi' : 
    (systemInfo?.os === 'macos' ? 'en0' : 'wlan0')
  );
  const [targetBssid, setTargetBssid] = useState('');
  const [clientMac, setClientMac] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const runAirmon = async (action: string) => {
    setRunning(true);
    try {
      const response = await fetch('/api/airmon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, interfaceName, targetBssid, clientMac }),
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
        <span>{systemInfo?.prompt || 'root@recon:~#'} wifi_scanner_and_monitor</span>
        <span style={{ fontSize: '0.875rem', background: 'var(--bg-tertiary)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--accent-primary)', textTransform: 'none' }}>
          {systemInfo?.os === 'windows' ? 'Admin Privileges Required' : 'UID 0 [root] Required'}
        </span>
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

        <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--danger)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={16} /> OFFENSIVE_WIFI_OPS
          </h3>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem' }}>Target BSSID (Base Station)</label>
              <input type="text" className="input" style={{ borderColor: 'rgba(255,0,0,0.2)' }} value={targetBssid} onChange={(e) => setTargetBssid(e.target.value)} placeholder="AA:BB:CC:DD:EE:FF" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem' }}>Client MAC (Optional)</label>
              <input type="text" className="input" style={{ borderColor: 'rgba(255,0,0,0.2)' }} value={clientMac} onChange={(e) => setClientMac(e.target.value)} placeholder="00:11:22:33:44:55" />
            </div>
            <button className="btn btn-danger" onClick={() => runAirmon('deauth')} disabled={running}>
              <XCircle size={18} /> DEAUTH_ATTACK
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

// ==============
// Wireshark Monitor (TShark)
// ==============
function WiresharkMonitor({ systemInfo }: { systemInfo: any }) {
  const [interfaceName, setInterfaceName] = useState(systemInfo?.os === 'windows' ? 'Wi-Fi' : 'eth0');
  const [filter, setFilter] = useState('tcp port 80 or icmp');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const startMonitor = async () => {
    setRunning(true);
    setOutput('');
    try {
      const response = await fetch('/api/wireshark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interfaceName, filter }),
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
      setOutput((prev) => prev + `\nError: ${err.message}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', textTransform: 'uppercase' }}>
        {systemInfo?.prompt || 'root@recon:~#'} wireshark_monitor
      </h2>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ width: '150px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Interface</label>
            <input type="text" className="input" value={interfaceName} onChange={(e) => setInterfaceName(e.target.value)} />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>BPF Filter (e.g. tcp, udp, icmp)</label>
            <input type="text" className="input" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="ip host 1.1.1.1" />
          </div>
          <div>
            <button className="btn btn-primary" onClick={startMonitor} disabled={running}>
              {running ? <RefreshCw className="badge-active" size={18} /> : <Activity size={18} />} 
              {running ? 'SNIFFING...' : 'START_CAPTURE'}
            </button>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.1rem' }}>Live Packet Stream</h3>
        <div className="terminal" ref={terminalRef} style={{ flex: 1, minHeight: '300px' }}>{output || 'Ready to intercept packets...'}</div>
      </div>
    </div>
  );
}

// ==============
// Exploitation Lab (MITM & Bruteforce)
// ==============
function ExploitationLab({ systemInfo }: { systemInfo: any }) {
  const [exploitMode, setExploitMode] = useState<'mitm' | 'bruteforce' | 'dos'>('mitm');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  // MITM State
  const [mitmTarget, setMitmTarget] = useState('');
  const [mitmGateway, setMitmGateway] = useState('');
  const [mitmIface, setMitmIface] = useState(systemInfo?.os === 'windows' ? 'Wi-Fi' : 'eth0');

  // Brute State
  const [bruteTarget, setBruteTarget] = useState('');
  const [bruteProto, setBruteProto] = useState('ssh');
  const [bruteUser, setBruteUser] = useState('root');
  const [bruteWordlist, setBruteWordlist] = useState('');

  // DoS State
  const [dosTarget, setDosTarget] = useState('');
  const [dosPort, setDosPort] = useState('80');
  const [dosMode, setDosMode] = useState('syn');

  const executeExploit = async () => {
    setRunning(true);
    setOutput(`[SYSTEM] Initializing ${exploitMode.toUpperCase()} module...\n`);
    
    abortControllerRef.current = new AbortController();

    const endpoint = exploitMode === 'mitm' ? '/api/mitm' : (exploitMode === 'bruteforce' ? '/api/bruteforce' : '/api/dos');
    const body = exploitMode === 'mitm' 
      ? { target: mitmTarget, gateway: mitmGateway, interfaceName: mitmIface }
      : exploitMode === 'bruteforce'
      ? { target: bruteTarget, protocol: bruteProto, username: bruteUser, wordlist: bruteWordlist }
      : { target: dosTarget, port: dosPort, mode: dosMode };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: abortControllerRef.current.signal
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
    } finally {
      setRunning(false);
      abortControllerRef.current = null;
    }
  };

  const stopExploit = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setOutput(prev => prev + '\n[SYSTEM] MISSION_ABORTED_BY_OPERATOR.\n');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--danger)', paddingBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--danger)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldAlert size={28} /> EXPLOITATION_LAB // {systemInfo?.os?.toUpperCase() || 'SYS'}_OPS
        </h2>
        <div className="badge-active" style={{ background: 'var(--danger)', width: 'auto', padding: '0.25rem 0.75rem', height: 'auto', fontSize: '0.75rem' }}>
          MISSION_READY
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '1rem' }}>
        <button 
          className={`btn ${exploitMode === 'mitm' ? 'btn-danger' : 'btn-secondary'}`} 
          onClick={() => setExploitMode('mitm')}
          style={{ flex: 1, height: '3rem' }}
        >
          <Compass size={18} /> ./ARP_SPOOF
        </button>
        <button 
          className={`btn ${exploitMode === 'bruteforce' ? 'btn-danger' : 'btn-secondary'}`} 
          onClick={() => setExploitMode('bruteforce')}
          style={{ flex: 1, height: '3rem' }}
        >
          <Power size={18} /> ./HYDRA_BRUTE
        </button>
        <button 
          className={`btn ${exploitMode === 'dos' ? 'btn-danger' : 'btn-secondary'}`} 
          onClick={() => setExploitMode('dos')}
          style={{ flex: 1, height: '3rem' }}
        >
          <Wifi size={18} /> ./FLOOD_ATTACK
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', border: '1px solid var(--danger-glow)', background: 'linear-gradient(135deg, #050000, #0f0505)' }}>
        {exploitMode === 'mitm' ? (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--danger)', marginBottom: '1.25rem', letterSpacing: '1px' }}>CONFIGURE_MITM_VECTORS</h3>
            <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>VICTIM_IP_TARGET</label>
                <input type="text" className="input" style={{ borderColor: 'rgba(255,0,0,0.3)' }} value={mitmTarget} onChange={(e) => setMitmTarget(e.target.value)} placeholder="0.0.0.0" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>GATEWAY_IP_SOURCE</label>
                <input type="text" className="input" style={{ borderColor: 'rgba(255,0,0,0.3)' }} value={mitmGateway} onChange={(e) => setMitmGateway(e.target.value)} placeholder="192.168.1.1" />
              </div>
              <div style={{ width: '120px' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>NET_IFACE</label>
                <input type="text" className="input" value={mitmIface} onChange={(e) => setMitmIface(e.target.value)} />
              </div>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--danger)', opacity: 0.8 }}>
              [WARNING] ARP Poisoning will reroute victim traffic through this node. Ensure IP Forwarding is active.
            </p>
          </div>
        ) : exploitMode === 'bruteforce' ? (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--danger)', marginBottom: '1.25rem', letterSpacing: '1px' }}>CONFIGURE_DICTIONARY_VECTORS</h3>
            <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 150px 150px', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>REMOTE_HOST</label>
                <input type="text" className="input" value={bruteTarget} onChange={(e) => setBruteTarget(e.target.value)} placeholder="192.168.1.x" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>SERVICE_PROTO</label>
                <select className="input" value={bruteProto} onChange={(e) => setBruteProto(e.target.value)}>
                  <option value="ssh">SSH</option>
                  <option value="ftp">FTP</option>
                  <option value="http-get">HTTP-GET</option>
                  <option value="telnet">Telnet</option>
                  <option value="mysql">MySQL</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>TARGET_USER</label>
                <input type="text" className="input" value={bruteUser} onChange={(e) => setBruteUser(e.target.value)} />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--danger)', marginBottom: '1.25rem', letterSpacing: '1px' }}>CONFIGURE_FLOOD_PARAMETERS</h3>
            <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 100px 150px', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>TARGET_HOST_IP</label>
                <input type="text" className="input" value={dosTarget} onChange={(e) => setDosTarget(e.target.value)} placeholder="0.0.0.0" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>TARGET_PORT</label>
                <input type="text" className="input" value={dosPort} onChange={(e) => setDosPort(e.target.value)} placeholder="80" />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>FLOOD_MODE</label>
                <select className="input" value={dosMode} onChange={(e) => setDosMode(e.target.value)}>
                  <option value="syn">SYN Flood</option>
                  <option value="udp">UDP Flood</option>
                  <option value="icmp">ICMP (Ping) Flood</option>
                </select>
              </div>
            </div>
          </div>
        )}
        
        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <span style={{ fontSize: '0.7rem', color: '#555', fontFamily: 'JetBrains Mono' }}>
             SYS_PROMPT: {systemInfo?.prompt || '...'} // {systemInfo?.os?.toUpperCase() || 'SYS'}_ENV: LOADED
           </span>
           {running ? (
             <button className="btn btn-danger" onClick={stopExploit} style={{ padding: '0.75rem 2rem' }}>
                <XCircle size={18} /> ABORT_MISSION
              </button>
           ) : (
             <button className="btn btn-danger" onClick={executeExploit} style={{ padding: '0.75rem 2rem' }}>
                <ShieldAlert size={18} /> EXECUTE_MISSION
              </button>
           )}
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
          <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', margin: 0 }}>Mission_Logs</h3>
          <span style={{ fontSize: '0.7rem', color: 'var(--danger)' }}>ENCRYPTED_STREAM_ACTIVE</span>
        </div>
        <div className="terminal" ref={terminalRef} style={{ flex: 1, minHeight: '200px', borderColor: 'var(--danger-glow)', background: '#080000' }}>
          {output || 'Awaiting reconnaissance data to initiate exploit vectors...'}
        </div>
      </div>
    </div>
  );
}
