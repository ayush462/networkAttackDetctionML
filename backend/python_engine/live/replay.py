from scapy.all import rdpcap
import time
from live.sniffer import packet_handler

def replay_pcap(path):
    try:
        pkts = rdpcap(path)
        print(f"[+] Loaded {len(pkts)} packets from {path}")
    except Exception as e:
        print(f"[!] Could not read PCAP {path}: {e}")
        return

    last_time = None

    from state import GLOBAL_STATE
    GLOBAL_STATE["stop_simulation"] = False
    
    for pkt in pkts:
        if GLOBAL_STATE.get("stop_simulation"):
            print("[!] REPLAY_ABORTED: STOP_SIGNAL_RECEIVED")
            break

        try:
            current_time = float(pkt.time)
            if last_time is not None:
                # Forensic Throttling: Ensure long duration for visual analysis (0.4s per packet)
                time.sleep(0.4) 

            packet_handler(pkt, pkt_time=current_time)
            last_time = current_time
        except Exception as e:
            # Silent fail for individual packets to avoid crashing the whole thread
            pass
            
    # Force flush the remaining buffer
    from live.sniffer import window, analyze_window, reset
    analyze_window(window)
    reset()

print("[+] Replay module loaded")
