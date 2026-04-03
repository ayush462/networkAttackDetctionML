from scapy.all import sniff, TCP, ARP
import time
from .analyzer import analyze_window

WINDOW = 2

window = {
    "start": time.time(),
    "replay_start": None,
    "pkt_count": 0,
    "syn": 0,
    "rst": 0,
    "ports": set(),
    "src": set(),
    "arp": 0,
    "macs": {},
    "attacker_ips": set(),
    "last_port": None,
    "last_proto": "TCP"
}

def reset(start_t=None):
    window["start"] = time.time()
    window["replay_start"] = start_t
    window["pkt_count"] = 0
    window["syn"] = window["rst"] = window["arp"] = 0
    window["ports"].clear()
    window["src"].clear()
    window["macs"].clear()
    window["attacker_ips"].clear()
    window["last_port"] = None
    window["last_proto"] = "TCP"

def packet_handler(pkt, pkt_time=None):
    if pkt.haslayer(TCP):
        ip = pkt[0][1]
        tcp = pkt[TCP]

        window["ports"].add(tcp.dport)
        window["src"].add(ip.src)
        window["attacker_ips"].add(ip.src)
        window["last_port"] = tcp.dport
        window["last_proto"] = "TCP"

        if tcp.flags == "S":
            window["syn"] += 1
        if "R" in tcp.flags:
            window["rst"] += 1

    if pkt.haslayer(ARP) and pkt[ARP].op == 2:
        arp = pkt[ARP]
        window["arp"] += 1
        window["macs"].setdefault(arp.psrc, set()).add(arp.hwsrc)
        
    window["pkt_count"] += 1
        
    current_time = pkt_time if pkt_time else time.time()
    if window["replay_start"] is None:
        window["replay_start"] = current_time

    # Trigger ML analysis if 2 seconds passed OR buffer gets too large (dense attacks)
    if current_time - window["replay_start"] >= WINDOW or window["pkt_count"] >= 300:
        analyze_window(window)
        reset(current_time)

def start_sniffer():
    sniff(prn=packet_handler, store=False)
