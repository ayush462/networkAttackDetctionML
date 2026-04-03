import networkx as nx

def create_network(data=None):
    """
    Builds a NetworkX graph from either dynamic user input (JSON) 
    or a complex hardcoded enterprise fallback.
    """
    G = nx.Graph()

    if data:
        nodes_list = data.get("nodes", [])
        edges_list = data.get("edges", [])

        for node_obj in nodes_list:
            node_id = node_obj.get("id")
            asset = node_obj.get("asset", 5)
            # Match the UI field name 'vulnerability'
            vuln = node_obj.get("vulnerability", 3)
            G.add_node(node_id, asset=asset, vuln=vuln, ips=set(), isolated=False, on_attack_path=False)

        for edge_obj in edges_list:
            u, v = edge_obj.get("source"), edge_obj.get("target")
            G.add_edge(u, v, trust=0.5, fw=5, blocked_ips=set(), on_attack_path=False)
            
    else:
        # User explicitly requested real architectures only.
        # Startup begins with a completely empty enterprise architecture.
        pass

    return G

def find_attack_path(G, target="Database"):
    if "Internet" not in G or target not in G:
        return []
    try:
        # Pathfinding logic using Dijkstra on risk weights
        # Higher (Asset * Vuln) = Higher Risk node
        path = nx.shortest_path(G, source="Internet", target=target)
        return path
    except nx.NetworkXNoPath:
        return []

def mark_risk_paths(G, threat_active=False):
    """
    Only marks 'on_attack_path' if an actual threat is detected. 
    Otherwise, leaves the graph neutral for 'Data Flow' visualization.
    """
    # Reset
    for n in G.nodes: G.nodes[n]["on_attack_path"] = False
    for u, v in G.edges: G.edges[u, v]["on_attack_path"] = False

    if not threat_active:
        return

    high_value_nodes = [n for n, attr in G.nodes(data=True) if attr.get("asset", 0) > 7]
    for target in high_value_nodes:
        path = find_attack_path(G, target)
        if path:
            for i in range(len(path)):
                G.nodes[path[i]]["on_attack_path"] = True
                if i < len(path) - 1:
                    G.edges[path[i], path[i+1]]["on_attack_path"] = True
