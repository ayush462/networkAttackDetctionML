import sys
import json
import os
from state import GLOBAL_STATE

def isolate_node(node_id):
    # This script simulates the backend side of node isolation
    # In a real live system, this would update the firewall/ACLs
    # Here we update the GLOBAL_STATE which is used by ws_server.py
    
    if "graph" in GLOBAL_STATE and GLOBAL_STATE["graph"] is not None:
        G = GLOBAL_STATE["graph"]
        if node_id in G.nodes:
            # Mark the node as isolated in its internal attributes
            G.nodes[node_id]["isolated"] = True
            
            # Optionally break all edges for this node to visually disconnect it
            # edges_to_remove = list(G.edges(node_id))
            # G.remove_edges_from(edges_to_remove)
            
            GLOBAL_STATE["version"] += 1
            return True
    return False

if __name__ == "__main__":
    if len(sys.argv) > 1:
        target = sys.argv[1]
        success = isolate_node(target)
        print(json.dumps({"success": success, "node": target}))
    else:
        print(json.dumps({"success": False, "error": "No target specified"}))
