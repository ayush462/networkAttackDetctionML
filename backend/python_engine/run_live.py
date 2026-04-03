import threading
import time
import os

from state import GLOBAL_STATE
from topology.topology import create_network
from live.sniffer import start_sniffer
from live.replay import replay_pcap

# =====================================================
# LIVE ENGINE ENTRYPOINT (TESTING MODE)
# =====================================================
# This file is responsible ONLY for:
# - Initializing the network graph
# - Starting the packet sniffer
# - Feeding traffic (PCAP replay or real traffic)
#
# 🚀 ENTERPRISE UPGRADE:
# - Replace PCAP replay with real network sniffing only
# - Or use scheduled / conditional PCAP replays for regression testing
# =====================================================


# =====================================================
# INIT NETWORK GRAPH
# =====================================================
GLOBAL_STATE["graph"] = create_network()
print("[+] Graph initialized")


# =====================================================
# START LIVE SNIFFER (THREAD)
# =====================================================
# Sniffer runs continuously and feeds packets
# into analyze_window() via Scapy callbacks
threading.Thread(
    target=start_sniffer,
    daemon=True
).start()

print("[+] Sniffer started")

# Give sniffer time to attach to interface
time.sleep(2)


# =====================================================
# PCAP PLAYLIST (TESTING / DEMO MODE)
# =====================================================
# 🔥 NO MANUAL CHANGES REQUIRED
# Just drop new PCAP files into /pcap folder
#
# 🚀 ENTERPRISE UPGRADE:
# - Disable PCAP replay
# - Use real traffic only
# - Or drive PCAP selection via API / UI
# =====================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PCAP_DIR = os.path.join(BASE_DIR, "pcap")

pcaps = [
    "nmap.pcap",             # scan
    "clarkr_sshbrute.pcap",  # brute-force
    "arp-storm.pcap"         # MITM
]

for pcap in pcaps:
    pcap_path = os.path.join(PCAP_DIR, pcap)

    if not os.path.exists(pcap_path):
        print(f"[!] PCAP not found, skipping: {pcap}")
        continue

    print(f"[+] Replaying PCAP: {pcap}")
    replay_pcap(pcap_path)

    # Allow ML windows + defense + UI to settle
    time.sleep(5)


# =====================================================
# KEEP PROCESS ALIVE
# =====================================================
# Sniffer + WebSocket/UI depend on this process running
#
# 🚀 ENTERPRISE UPGRADE:
# - Run under systemd / Docker / Kubernetes
# - Add health checks
# =====================================================
print("[+] Live engine running. Press Ctrl+C to stop.")

while True:
    time.sleep(1)
