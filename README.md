# 🛡️ NET_RECON_PRO v2.0

A powerful, web-based Network Reconnaissance and Offensive Security dashboard built with Next.js and Node.js. Designed for educational security research and penetration testing on Kali Linux environments.

![NetRecon Dashboard](https://img.shields.io/badge/Security-Offensive-red?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![Kali Linux](https://img.shields.io/badge/Kali-Linux-blue?style=for-the-badge&logo=kali-linux)

## 🚀 Overview

NET_RECON_PRO provides a centralized, terminal-inspired interface to execute professional networking and security tools. It streams real-time stdout from system-level utilities directly to your browser using Server-Sent Events (SSE).

**For detailed operation instructions and examples, see [GuideLine.md](./GuideLine.md).**

## ✨ Key Features

### 📡 Network Monitoring
- **Real-time Traffic Metrics**: Live graph of RX/TX bandwidth usage.
- **Packet Monitor (Wireshark/TShark)**: Live packet interception with custom BPF (Berkeley Packet Filter) support.
- **WiFi Scanner**: Manage wireless interfaces with `airmon-ng` and scan for APs with `airodump-ng`.

### 🔍 Reconnaissance
- **IP Checker (Discovery)**: Sweeps subnets (CIDR) to identify active hosts using `arp-scan`.
- **Port Scanner (Nmap)**: Multiple scan modes including Quick, Detailed, Ping Sweep, and advanced NSE Vulnerability scanning.
- **Net Toolkit**: Essential CLI tools like `ping`, `traceroute`, and `dns-lookup`.

### ⚔️ Exploitation Lab (Offensive Operations)
- **ARP Spoofing (MITM)**: Poison targets to intercept traffic (automates IP forwarding).
- **Bruteforce (Hydra)**: Automated password testing for SSH, FTP, HTTP, and more using system wordlists.

## 🛠️ Prerequisites

The system assumes a **Kali Linux** or similar Debian-based environment with the following tools installed:

```bash
sudo apt update
sudo apt install nmap tshark aircrack-ng dsniff hydra arp-scan
```

### Sudo Permissions
The application executes system-level commands using `sudo`. For smooth operation, the user running the Node server should have passwordless sudo access for these specific binaries, or the app should be run in an environment where sudo prompts are handled or unnecessary.

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd NetRecon
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

4. **Access UI**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## ⚠️ Security Warning & Disclaimer

**Usage of NET_RECON_PRO for attacking targets without prior mutual consent is illegal.**

It is the end user's responsibility to obey all applicable local, state, and federal laws. Developers assume no liability and are not responsible for any misuse or damage caused by this program. This tool is intended for **EDUCATIONAL PURPOSES ONLY**.

---
*Built with ❤️ for Security Professionals.*
