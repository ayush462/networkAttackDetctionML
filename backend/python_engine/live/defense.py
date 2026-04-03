# live/defense.py
import time
from state import GLOBAL_STATE

ISOLATION_THRESHOLD = 0.8

def ml_defense_decision(ip):
    attacker = GLOBAL_STATE["attackers"].get(ip)
    if not attacker or attacker["isolated"]:
        return

    if attacker["score"] >= ISOLATION_THRESHOLD:
        isolate_attacker(ip, attacker)


def isolate_attacker(ip, attacker):
    G = GLOBAL_STATE["graph"]
    node = attacker["current_node"]

    if not G or not node or node not in G:
        return

    for neighbor in G.neighbors(node):
        edge = G[node][neighbor]
        blocked = edge.setdefault("blocked_ips", set())
        blocked.add(ip)

        # cap per edge
        if len(blocked) > 3:
            blocked.pop()

    attacker["isolated"] = True
    attacker["events"].append({
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime()),
        "level": "INFO",
        "source": "DEFENSE",
        "message": f"IP {ip} isolated at node {node}",
        "status": "SUCCESS"
    })
