import os from 'os';
import fs from 'fs';

export type OSPlatform = 'windows' | 'macos' | 'linux';

export function getOS(): OSPlatform {
  const platform = os.platform();
  if (platform === 'win32') return 'windows';
  if (platform === 'darwin') return 'macos';
  return 'linux';
}

/**
 * Normalizes command execution across platforms.
 * Handles the 'sudo' prefix (omitting it on Windows) and adjusts command names.
 */
export function getCommand(cmd: string, args: string[]): { cmd: string; args: string[] } {
  const osType = getOS();

  // Basic command mappings
  let finalCmd = cmd;
  const finalArgs = [...args];

  if (cmd === 'ping') {
    if (osType === 'windows') {
      // Find '-c' in args and replace with '-n'
      const cIndex = finalArgs.indexOf('-c');
      if (cIndex !== -1) {
        finalArgs[cIndex] = '-n';
      }
    }
  } else if (cmd === 'traceroute' && osType === 'windows') {
    finalCmd = 'tracert';
  } else if (cmd === 'nmap' && osType === 'windows') {
    // Try to find nmap in common installation paths if it's not in PATH
    const commonPaths = [
      'C:\\Program Files (x86)\\Nmap\\nmap.exe',
      'C:\\Program Files\\Nmap\\nmap.exe'
    ];
    for (const p of commonPaths) {
      if (fs.existsSync(p)) {
        finalCmd = p;
        break;
      }
    }
  } else if (cmd === 'tshark' && osType === 'windows') {
    const commonPaths = [
      'C:\\Program Files\\Wireshark\\tshark.exe',
      'C:\\Program Files (x86)\\Wireshark\\tshark.exe'
    ];
    for (const p of commonPaths) {
      if (fs.existsSync(p)) {
        finalCmd = p;
        break;
      }
    }
  }

  // Handle sudo
  if (osType === 'windows') {
    return { cmd: finalCmd, args: finalArgs };
  }

  // On macOS/Linux, some commands might need sudo. 
  // For this app, we've been using sudo for almost everything sensitive.
  const sudoRequired = ['nmap', 'airmon-ng', 'airodump-ng', 'aireplay-ng', 'tshark', 'hping3', 'hydra', 'arpspoof', 'ettercap'];
  
  if (sudoRequired.includes(cmd)) {
    return { cmd: 'sudo', args: [finalCmd, ...finalArgs] };
  }

  return { cmd: finalCmd, args: finalArgs };
}

export function getShellPrompt(): string {
  const osType = getOS();
  let username = 'user';
  try {
    username = os.userInfo().username || 'user';
  } catch (e) {
    // userInfo can throw on some systems/environments
  }
  const hostname = os.hostname() || 'recon';
  
  if (osType === 'windows') {
    return `PS C:\\Users\\${username}>`;
  } else if (osType === 'macos') {
    return `${username}@${hostname} %`;
  }
  return `${username === 'root' ? 'root' : username}@${hostname}:~${username === 'root' ? '#' : '$'}`;
}
