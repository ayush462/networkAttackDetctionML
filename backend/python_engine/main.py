import json
import os
import ipaddress
import sys
import pandas as pd
import networkx as nx
import numpy as np

from topology.topology import create_network
from ml.compromise_model import train_model

# =====================================================
# JSON SAFETY FIX (CRITICAL)
# =====================================================

def to_native(obj):
    if isinstance(obj, dict):
        return {k: to_native(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [to_native(v) for v in obj]
    if isinstance(obj, (set, np.ndarray)):
        return [to_native(v) for v in obj.tolist()] if isinstance(obj, np.ndarray) else [to_native(v) for v in obj]
    if hasattr(obj, "item"):
        return obj.item()
    return obj

# =====================================================
# FILE PATH
# =====================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "conn.csv")

# =====================================================
# ENTERPRISE DYNAMICS
# =====================================================

ENTERPRISE_SUBNETS = {
    "User-PC": ["192.168.3.0/24", "10.0.2.0/24"],
    "Server": ["10.0.0.0/24"],
    "Database": ["10.0.1.0/24"],
    "VPN": ["172.16.255.0/24"],
}

NODE_TYPES = {
    "Internet": "router",
    "User-PC": "switch",
    "Server": "server",
    "Database": "server",
    "DMZ": "switch",
    "VPN": "router"
}

def map_ip_to_node(ip):
    try:
        ip_obj = ipaddress.ip_address(ip)
    except ValueError:
        return "Internet"

    for node, subnets in ENTERPRISE_SUBNETS.items():
        for subnet in subnets:
            if ip_obj in ipaddress.ip_network(subnet):
                return node
    return "Internet"

def extract_ip_intelligence():
    if not os.path.exists(CSV_PATH):
        return {}

    try:
        df = pd.read_csv(
            CSV_PATH,
            sep="\t",
            names=["src", "dst", "duration", "state", "history"],
            dtype=str
        )
        ip_stats = {}
        for ip in df["dst"].unique():
            flows = df[df["dst"] == ip]
            ip_stats[ip] = {
                "total_flows": int(len(flows)),
                "failed_conns": int(flows["state"].isin(["S0", "RSTO", "RSTR"]).sum()),
                "syn_rate": float(flows["history"].str.contains("S", na=False).sum() / max(len(flows), 1)),
                "unique_sources": int(flows["src"].nunique()),
            }
        return ip_stats
    except Exception:
        return {}

def ip_metrics_to_vuln(m):
    score = (2 + m["syn_rate"] * 5 + m["failed_conns"] / 50 + m["unique_sources"] / 20)
    return min(round(score, 2), 10)

import base64

# =====================================================
# DYNAMIC TOPOLOGY INGESTION
# =====================================================

topo_data = None
if len(sys.argv) > 1 and sys.argv[1]:
    try:
        raw_topo = base64.b64decode(sys.argv[1]).decode('utf-8')
        topo_data = json.loads(raw_topo)
    except Exception as e:
        # Fallback to default if decoding fails
        pass

network = create_network(topo_data)
model_pipeline = train_model()
ip_stats = extract_ip_intelligence()
node_ip_details = {}

# Map Traffic (Generic or Dynamic)
for ip, metrics in ip_stats.items():
    node = map_ip_to_node(ip)
    
    # Check if node exists in our current network model
    if node in network.nodes:
        network.nodes[node]["ips"].add(ip)
        node_ip_details.setdefault(node, []).append({"ip": ip, **metrics})
    elif len(network.nodes) > 0:
        # If node not found and it's a dynamic topology, we can map to first node or 'Internet'
        # For SaaS grade, mapping to the closest logical ingress is better
        target_node = list(network.nodes.keys())[0] if "Internet" not in network.nodes else "Internet"
        network.nodes[target_node]["ips"].add(ip)
        node_ip_details.setdefault(target_node, []).append({"ip": ip, **metrics})

# Recalculate Node Health
for node, ip_list in node_ip_details.items():
    avg_vuln = sum(ip_metrics_to_vuln(ip_stats[ip["ip"]]) for ip in ip_list) / len(ip_list)
    network.nodes[node]["vuln"] = round(avg_vuln, 2)

if len(network.nodes) == 0:
    result = {
        "attack_path": [],
        "risk_score": 0,
        "risk_level": "NONE",
        "nodes": [],
        "edges": []
    }
    print(json.dumps(to_native(result), indent=2))
    sys.exit(0)

def get_node_prob(node):
    vuln = network.nodes[node].get("vuln", 5.0)
    asset = network.nodes[node].get("asset", 5)
    fw_vals = [network[node][n].get("fw", 5) for n in network.neighbors(node)]
    avg_fw = sum(fw_vals) / len(fw_vals) if fw_vals else 5
    
    # Use the model pipeline for prediction
    features = np.array([[vuln, asset, avg_fw]])
    prob = model_pipeline.predict_proba(features)[0][1]
    return round(prob, 3)

# Path Discovery
def ml_attack_weight(u, v, d):
    return 1 / (get_node_prob(v) + 0.01)

try:
    ingress = "Internet" if "Internet" in network.nodes else list(network.nodes.keys())[0]
    egress = "Database" if "Database" in network.nodes else sorted(network.nodes.items(), key=lambda x: x[1].get("asset", 0), reverse=True)[0][0]
    path = nx.dijkstra_path(network, ingress, egress, weight=ml_attack_weight)
except Exception:
    path = []

if path:
    risk_score = round(sum(network.nodes[n].get("asset", 0) * network.nodes[n].get("vuln", 0) for n in path) / len(path), 2)
else:
    risk_score = 0
    
risk_level = "HIGH" if risk_score >= 6 else "MEDIUM" if risk_score >= 3 else "LOW" if risk_score > 0 else "NONE"

# SaaS Payload
result = {
    "attack_path": path,
    "risk_score": risk_score * 10, # 0-100 scale
    "risk_level": risk_level,
    "nodes": [
        {
            "id": n,
            "type": NODE_TYPES.get(n, "server"),
            "asset": network.nodes[n]["asset"],
            "vulnerability": network.nodes[n]["vuln"],
            "compromise_probability": get_node_prob(n),
            "ips": list(network.nodes[n]["ips"]),
            "isolated": network.nodes[n].get("isolated", False)
        }
        for n in network.nodes()
    ],
    "edges": [
        {
            "source": u, "target": v,
            "trust": network[u][v].get("trust", 5),
            "firewall_strength": network[u][v].get("fw", 5)
        }
        for u, v in network.edges()
    ]
}

print(json.dumps(to_native(result), indent=2))
