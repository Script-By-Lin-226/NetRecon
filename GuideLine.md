# 📑 NET_RECON_PRO: Professional Usage Guidelines

This document provides a deep dive into the operation of the NET_RECON_PRO suite with practical examples for educational security research.

---

## 🚦 Phase 1: Passive Reconnaissance

### 1. Subnet Discovery (`./IP_CHECKER`)
Identify active hosts on your target network before launching specific scans.
- **Scenario**: You are connected to a new lab network and want to find the IP of the target server.
- **Example**:
  - **Target Subnet**: `192.168.1.0/24`
  - **Interface**: `eth0`
  - **Action**: Click `INIT_SWEEP`.
  - **Expected Result**: A list of MAC addresses and IPs currently alive on the LAN.

### 2. Network Toolkit (`./NET_TOOLS`)
Validate reachability and trace paths.
- **Example (DNS)**: Set mode to `DNS Records Lookup` and target `google.com` to identify A, AAAA, and MX records.
- **Example (Traceroute)**: Use `Traceroute` to see how many hops exist between you and a target server.

---

## 🔬 Phase 2: Active Service Analysis

### 3. Port Scanning (`./PORT_SCANNER`)
Discover open ports and potential vulnerabilities.
- **Example (Quick)**: Scan `127.0.0.1` (-F) to find commonly open ports (80, 443, 22).
- **Example (Aggressive)**: Use `Detailed (-A)` on a known host to detect OS version and service names.
- **Example (VULN_SCAN)**: 
  - **Target**: `192.168.1.5`
  - **Type**: `VULN_SCAN`
  - **Educational Goal**: Identify if the target is running an outdated version of SMB or FTP with known CVEs.

### 4. Packet Monitoring (`./PKT_MONITOR`)
Analyze data flow in real-time.
- **Scenario**: Monitor HTTP traffic on your local network.
- **Example**:
  - **Interface**: `any`
  - **BPF Filter**: `port 80`
  - **Action**: `START_CAPTURE`. Look for GET/POST requests in the stream.

---

## ⚡ Phase 3: Offensive & WiFi Operations (Sudo Required)

### 5. WiFi Security (`./WIFI_SCANNER`)
- **Step 1**: Run `CHK_CONF` to find the correct interface name.
- **Step 2**: Click `ENGAGE_MON` to put `wlan0` into monitor mode (`wlan0mon`).
- **Step 3**: Click `SCAN_WIFI` to see surrounding access points.
- **Step 4 (Deauth)**: 
  - **Target BSSID**: `00:11:22:33:44:55` (Target Router)
  - **Action**: `DEAUTH_ATTACK` to simulate a WiFi client disconnection scenario.

### 6. Exploitation Lab (`./EXPLOIT_LAB`)
Dangerous functions for high-level research.

#### ARP Spoofing (MITM)
- **Goal**: Reroute traffic from a victim host through your machine.
- **Example**:
  - **Victim IP**: `192.168.1.10`
  - **Gateway IP**: `192.168.1.1`
  - **Action**: `EXECUTE_MISSION`.
  - **Verification**: Use the `PKT_MONITOR` simultaneously to see the victim's traffic.

#### Hydra Bruteforce
- **Goal**: Test password strength on a local service.
- **Example**:
  - **Target Host**: `192.168.1.10`
  - **Protocol**: `ssh`
  - **Username**: `pi`
  - **Action**: `EXECUTE_MISSION`. 

#### SYN Flood (DoS Simulation)
- **Goal**: Test network resilience against SYN floods.
- **Example**:
  - **Target Host**: `10.0.0.5`
  - **Target Port**: `80`
  - **Mode**: `SYN Flood`
  - **Action**: `EXECUTE_MISSION`. Use `ABORT_MISSION` to stop immediately.

---

## 🔐 Safety & Ethical Usage
1. **Permission**: Never scan or attack a network you do not own or have written permission for.
2. **Clean-up**: Always stop active attacks (Deauth, Spoof, Flood) as soon as your research objective is met.
3. **Logs**: Keep documentation of your tests for professional reporting.

---
> [!NOTE]
> All offensive functions require `sudo` permissions on the host system (Kali Linux recommended).
