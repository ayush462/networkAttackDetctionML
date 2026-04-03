import asyncio
import json
import threading
import time
import os
import sqlite3
from fastapi import FastAPI, WebSocket
import uvicorn
import networkx as nx
from pydantic import BaseModel

from state import GLOBAL_STATE
from topology.topology import create_network, mark_risk_paths
from live.sniffer import start_sniffer
from db_helper import get_latest_topology, save_log_to_db

app = FastAPI()

# ===============================
# DB UTILS (Access shared users.db)
# ===============================
DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "node_server", "users.db")

def get_user_topology(user_id):
    topo_data = get_latest_topology(user_id)
    return json.loads(topo_data) if topo_data else None

# ===============================
# INIT LIVE ENGINE
# ===============================
def start_live_engine(user_id=None):
    try:
        topo_data = get_user_topology(user_id) if user_id else None
        
        # Re-initialize the graph with user-specific data
        GLOBAL_STATE["graph"] = create_network(topo_data)
        mark_risk_paths(GLOBAL_STATE["graph"])
        GLOBAL_STATE["version"] += 1
        
        print(f"[+] Engine synced for user: {user_id or 'System'}")

        # Network sniffer decommissioned to ensure 'Real Data Only' environment.
        # Simulation is now driven exclusively by PCAP ingestion.
        pass

    except Exception as e:
        print(f"[!] Fatal error in live engine: {e}")

# Initial start disabled to avoid auto-sniffing background noise
# start_live_engine()

# ===============================
# INGESTION API
# ===============================
class IngestRequest(BaseModel):
    pcap_path: str
    user_id: int = None

@app.post("/api/ingest")
async def ingest_pcap(req: IngestRequest):
    if req.user_id:
        start_live_engine(req.user_id)
        
    # Reset existing attackers to ensure fresh data for each ingestion
    GLOBAL_STATE["attackers"] = {}
    GLOBAL_STATE["version"] += 1
        
    def run_replay():
        from live.replay import replay_pcap
        replay_pcap(req.pcap_path)

    threading.Thread(target=run_replay, daemon=True).start()
    return {"message": "Ingestion started"}

# ===============================
# WEBSOCKET
# ===============================
@app.websocket("/ws/graph")
async def graph_ws(ws: WebSocket):
    await ws.accept()
    focused_ip = None
    last_version = -1

    import traceback
    try:
        while True:
            # Consolidate all incoming commands into a single listener
            try:
                msg = await asyncio.wait_for(ws.receive_text(), timeout=0.1)
                if msg:
                    payload = json.loads(msg)
                    
                    # 1. System Sync
                    if "user_id" in payload:
                        start_live_engine(payload["user_id"])
                    
                    # 2. Forensic Focus
                    focused_ip = payload.get("focus_ip", focused_ip)

                    # 3. Tactical Commands
                    cmd = payload.get("command")
                    if cmd == "isolate" and GLOBAL_STATE["graph"] is not None:
                        target_node = payload.get("node_id")
                        if target_node in GLOBAL_STATE["graph"]:
                            GLOBAL_STATE["graph"].nodes[target_node]["isolated"] = True
                            save_log_to_db("INFO", f"MANUAL_ISOLATION: Node {target_node} sequestered.", "CORE_OPS")
                            GLOBAL_STATE["version"] += 1
                    
                    elif cmd == "reset":
                        GLOBAL_STATE["stop_simulation"] = True
                        GLOBAL_STATE["attackers"] = {}
                        save_log_to_db("INFO", "SIMULATION_TERMINATED: State flushed.", "SYSTEM_CORE")
                        GLOBAL_STATE["version"] += 1
            except asyncio.TimeoutError:
                pass
            except Exception as e:
                print(f"[!] CMD_PARSE_ERR: {e}")

            # 4. State Synchronization
            if GLOBAL_STATE["graph"] is not None and GLOBAL_STATE["version"] != last_version:
                try:
                    data = serialize_graph(GLOBAL_STATE["graph"], focused_ip)
                    await ws.send_text(json.dumps(data, default=str))
                    last_version = GLOBAL_STATE["version"]
                except Exception as e:
                    print(f"[!] SERIALIZATION_ERR: {e}")
                    traceback.print_exc()

            await asyncio.sleep(0.5)

    except Exception as e:
        print(f"[!] WebSocket fatal connection error: {e}")
        traceback.print_exc()

# ===============================
# GRAPH SERIALIZATION 
# ===============================
def serialize_graph(G, focused_ip=None):
    if G is None: return {"nodes":[], "links":[], "version":0}
    
    # Only show 'Red' attack paths if an actual attacker is detected in telemetry
    threat_active = len(GLOBAL_STATE.get("attackers", {})) > 0
    mark_risk_paths(G, threat_active=threat_active)

    nodes = []
    for n, attr in G.nodes(data=True):
        # Naturally detect if it's currently under attack via ML
        is_attacked = attr.get("on_attack_path", False)
        for ip, attacker in GLOBAL_STATE.get("attackers", {}).items():
            if attacker.get("current_node") == n or any(p.get("to") == n or p.get("from") == n for p in attacker.get("paths", [])):
                is_attacked = True

        nodes.append({
            "id": n,
            "asset": attr.get("asset", 5),
            "vulnerability": attr.get("vuln", 3),
            "isolated": attr.get("isolated", False) or any(attacker.get("isolated", False) and attacker.get("current_node") == n for attacker in GLOBAL_STATE.get("attackers", {}).values()),
            "on_attack_path": is_attacked,
            "attacker_ips": [ip for ip, attacker in GLOBAL_STATE.get("attackers", {}).items() if attacker.get("current_node") == n],
            "ips": list(attr.get("ips", []))
        })
    
    links = []
    for u, v, attr in G.edges(data=True):
        is_edge_attacked = attr.get("on_attack_path", False)
        for ip, attacker in GLOBAL_STATE.get("attackers", {}).items():
            for p in attacker.get("paths", []):
                if (p.get("from") == u and p.get("to") == v) or (p.get("from") == v and p.get("to") == u):
                    is_edge_attacked = True

        links.append({
            "source": u,
            "target": v,
            "on_attack_path": is_edge_attacked
        })

    logs = []
    for ip, attacker in GLOBAL_STATE.get("attackers", {}).items():
        logs.extend(attacker.get("events", []))
    
    # Sort logs by timestamp just to be safe if they span correctly
    logs = sorted(logs, key=lambda x: x.get("timestamp", ""))

    return {
        "nodes": nodes,
        "links": links,
        "version": GLOBAL_STATE["version"],
        "logs": logs[-100:]
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
