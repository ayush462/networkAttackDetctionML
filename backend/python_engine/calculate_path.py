import sys
import json
import networkx as nx
from topology.topology import create_network

def main():
    if len(sys.argv) < 4:
        print(json.dumps({"error": "USAGE: python calculate_path.py <b64_topology> <source> <target>"}))
        return

    try:
        import base64
        topo_json = json.loads(base64.b64decode(sys.argv[1]).decode('utf-8'))
        source = sys.argv[2]
        target = sys.argv[3]

        G = create_network(topo_json)
        
        if source not in G or target not in G:
            print(json.dumps({"error": "NODE_NOT_IN_GRAPH"}))
            return

        # Use ML-adjacent Dijkstra for pathfinding
        path = nx.shortest_path(G, source=source, target=target)
        
        # Convert path to required edge format for frontend if needed
        # But frontend usually just wants the hops
        print(json.dumps({"path": path}))

    except Exception as e:
        print(json.dumps({"error": str(e)}))

if __name__ == "__main__":
    main()
