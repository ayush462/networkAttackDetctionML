# live/analyzer.py
import time
from ml.live_attack_model import predict_attack
from state import GLOBAL_STATE
from .defense import ml_defense_decision
from db_helper import save_log_to_db

MOVE_COOLDOWN = 3

def infer_initial_node(_):
    G = GLOBAL_STATE.get("graph")
    if G:
        if "Internet" in G.nodes: return "Internet"
        if len(G.nodes) > 0: return list(G.nodes)[0]
    return "Internet"

def infer_lateral_move(node):
    G = GLOBAL_STATE.get("graph")
    if not G or node not in G:
        return None
    neighbors = list(G.neighbors(node))
    return neighbors[0] if neighbors else None


def analyze_window(w):
    total = max(w["syn"] + w["rst"] + w["arp"], 1)

    features = [
        w["syn"] / total,
        w["rst"] / total,
        len(w["ports"]),
        len(w["src"]),
        w["arp"],
        max((len(v) for v in w["macs"].values()), default=1)
    ]

    attack, confidence = predict_attack(features)
    
    # High-Yield Model Correction (Ignore background chatter)
    if attack == "normal":
        # Ignore common innocuous ports often seen during development/standard browsing
        filtered_ports = {p for p in w["ports"] if p not in [80, 443, 5173, 5000, 3000, 8000]}
        
        if len(filtered_ports) >= 25: # Increased threshold from 10 to 25
            attack = "scan"
            confidence = 0.88 + (min(len(filtered_ports), 100) / 1000)
        elif (w["syn"] + w["rst"]) > 100: # Increased threshold from 25 to 100
            attack = "bruteforce"
            confidence = 0.92
        elif w["arp"] > 15: # Increased threshold from 10 to 15
            attack = "mitm"
            confidence = 0.95
        else:
            return

    attackers = GLOBAL_STATE.get("attackers", {})
    now = time.time()
    confidence_pct = int(confidence * 100)

    for ip in w["attacker_ips"]:
        if ip not in attackers:
            attackers[ip] = {
                "attack_type": attack,
                "current_node": infer_initial_node(attack),
                "score": 0.0,
                "isolated": False,
                "paths": [],
                "events": [],
                "last_move": 0
            }

            proto_info = f" via {w['last_proto']}:{w['last_port']}" if w["last_port"] else ""
            evt = {
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime()),
                "level": "CRITICAL" if confidence_pct >= 85 else "WARN",
                "source": "IDS_SENSOR",
                "message": f"[{attack.upper()}] {confidence_pct}% detected from {ip}{proto_info}",
                "status": "ALERT"
            }
            attackers[ip]["events"].append(evt)
            save_log_to_db(evt["level"], evt["message"], evt["source"])

        attacker = attackers[ip]

        if attacker["isolated"]:
            continue

        attacker["attack_type"] = attack
        attacker["score"] += confidence

        # lateral movement (slow & readable)
        if now - attacker["last_move"] >= MOVE_COOLDOWN:
            next_node = infer_lateral_move(attacker["current_node"])
            if next_node:
                prev = attacker["current_node"]
                attacker["current_node"] = next_node
                attacker["last_move"] = now

                attacker["paths"].append({
                    "from": prev,
                    "to": next_node,
                    "timestamp": now,
                    "severity": "medium",
                    "ip": ip,
                    "attack": attack
                })

                attacker["paths"] = attacker["paths"][-6:]
                evt = {
                    "timestamp": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime()),
                    "level": "CRITICAL" if attack in ["bruteforce", "exploit"] else "WARN",
                    "source": "ML_CORE",
                    "message": f"CRITICAL_BREACH: {ip} migrated to {next_node} (Vector: {attack})",
                    "status": "VULNERABILITY_EXPLOITED"
                }
                attacker["events"].append(evt)
                save_log_to_db(evt["level"], evt["message"], evt["source"])

        attacker["events"] = attacker["events"][-20:]
        ml_defense_decision(ip)

    # throttle UI updates
    if now - GLOBAL_STATE["_last_ui_push"] > 1.5:
        GLOBAL_STATE["version"] += 1
        GLOBAL_STATE["_last_ui_push"] = now
