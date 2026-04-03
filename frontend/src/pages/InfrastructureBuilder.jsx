import { useState, useEffect } from "react"
import { 
  Plus, 
  Trash2, 
  Save, 
  Network, 
  Server, 
  HardDrive, 
  Shield, 
  Cpu, 
  Radio, 
  Database,
  HelpCircle,
  Info,
  ChevronRight,
  ChevronDown,
  Loader2,
  GitMerge,
  GitBranch,
  Circle,
  Square
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function InfrastructureBuilder() {
  const [nodes, setNodes] = useState([])
  const [edges, setEdges] = useState([])

  const [newNode, setNewNode] = useState({ id: "", type: "server", asset: 5, vulnerability: 3 })
  const [newEdge, setNewEdge] = useState({ source: "", target: "" })
  const [showGuide, setShowGuide] = useState(true)
  const [fetching, setFetching] = useState(false)

  // =====================================================
  // PERSISTENCE: LOAD LATEST TOPOLOGY
  // =====================================================
  useEffect(() => {
    const fetchLatest = async () => {
      setFetching(true)
      try {
        const res = await fetch("http://localhost:5000/api/topologies", {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const data = await res.json()
        if (data && data.length > 0) {
          const latest = JSON.parse(data[data.length - 1].data);
          if (latest.nodes) setNodes(latest.nodes);
          if (latest.edges) setEdges(latest.edges);
          toast.success("ARCHITECTURE RESTORED: SITE-A")
        }
      } catch (err) {
        toast.error("REMOTE_SYNC_FAILED")
      } finally {
        setFetching(false)
      }
    }
    fetchLatest()
  }, [])

  const addNode = () => {
    if (!newNode.id) return toast.error("NODE_ID_REQUIRED")
    if (nodes.find(n => n.id === newNode.id)) return toast.error("DUPLICATE_ID")
    setNodes([...nodes, newNode])
    setNewNode({ id: "", type: "server", asset: 5, vulnerability: 3 })
    toast.success(`NODE [${newNode.id}] INITIALIZED`)
  }

  const addEdge = async () => {
    if (!newEdge.source || !newEdge.target) return toast.error("IPS_OR_ID_MISSING")
    if (newEdge.source === newEdge.target) return toast.error("SELF_LOOP_REJECTED")

    try {
      const res = await fetch("http://localhost:5000/api/topology/path", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ source: newEdge.source, target: newEdge.target, data: { nodes, edges } })
      })
      const result = await res.json()
      
      if (result.path && result.path.length > 1) {
        const newPaths = [];
        for (let i = 0; i < result.path.length - 1; i++) {
          newPaths.push({ source: result.path[i], target: result.path[i+1], trust: 0.5, fw: 5 });
        }
        // Deduplicate and Add
        const updatedEdges = [...edges];
        newPaths.forEach(np => {
          if (!updatedEdges.find(e => (e.source === np.source && e.target === np.target))) {
            updatedEdges.push(np);
          }
        });
        setEdges(updatedEdges);
        toast.success(`TUNNEL SYNCHRONIZED: ${result.path.join(" -> ")}`)
      } else {
        // Fallback or Direct
        setEdges([...edges, { ...newEdge, trust: 0.5, fw: 5 }])
        toast.info("DIRECT_LINK_ESTABLISHED: NO INTERMEDIATE HOPS FOUND")
      }
    } catch (err) {
      toast.error("PATH_CALCULATION_ERROR")
    }

    setNewEdge({ source: "", target: "" })
  }

  const applyTemplate = (type) => {
    const baseNodes = [
      { id: "Internet", type: "router", asset: 1, vulnerability: 10 },
      { id: "FW-CORE", type: "firewall", asset: 9, vulnerability: 1 },
      { id: "SVR-01", type: "server", asset: 7, vulnerability: 3 },
      { id: "DB-MAIN", type: "database", asset: 10, vulnerability: 2 },
      { id: "EDGE-01", type: "iot", asset: 4, vulnerability: 6 },
      { id: "LB-01", type: "load-balancer", asset: 6, vulnerability: 3 },
    ];

    let newNodes = [...baseNodes];
    let newEdges = [];

    if (type === "star") {
      // Internet -> FW-CORE -> All Others
      newEdges = [
        { source: "Internet", target: "FW-CORE", trust: 0.1, fw: 9 },
        ...baseNodes.filter(n => n.id !== "FW-CORE" && n.id !== "Internet").map(n => ({ source: "FW-CORE", target: n.id, trust: 0.9, fw: 8 }))
      ];
    } else if (type === "mesh") {
      // All-to-all including Internet
      for (let i = 0; i < baseNodes.length; i++) {
        for (let j = i + 1; j < baseNodes.length; j++) {
          newEdges.push({ source: baseNodes[i].id, target: baseNodes[j].id, trust: 0.7, fw: 5 });
        }
      }
    } else if (type === "bus") {
      // Internet -> FW-CORE -> SVR-01 -> DB-MAIN...
      for (let i = 0; i < baseNodes.length - 1; i++) {
        newEdges.push({ source: baseNodes[i].id, target: baseNodes[i+1].id, trust: 0.8, fw: 4 });
      }
    } else if (type === "ring") {
      // Loop including Internet
      for (let i = 0; i < baseNodes.length; i++) {
        newEdges.push({ 
          source: baseNodes[i].id, 
          target: baseNodes[(i + 1) % baseNodes.length].id, 
          trust: 0.85, 
          fw: 6 
        });
      }
    }

    setNodes(newNodes);
    setEdges(newEdges);
    toast.success(`TOPOLOGY TEMPLATE APPLIED: ${type.toUpperCase()}`)
  }

  const saveTopology = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/topology", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ name: "Production-Net-01", data: { nodes, edges } })
      })
      if (res.ok) toast.success("INFRASTRUCTURE PERSISTED TO SECURE STORAGE")
      else toast.error("FAILED TO SYNC ARCHITECTURE")
    } catch (err) {
      toast.error("REMOTE_SERVER_UNREACHABLE")
    }
  }

  const getNodeIcon = (type) => {
    switch(type) {
      case 'server': return <Server className="h-4 w-4" />
      case 'database': return <Database className="h-4 w-4" />
      case 'firewall': return <Shield className="h-4 w-4" />
      case 'iot': return <Radio className="h-4 w-4" />
      case 'load-balancer': return <Cpu className="h-4 w-4" />
      default: return <Network className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
            <Network className="h-3 w-3" /> Architecture Lab
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Infrastructure Builder</h1>
          <p className="max-w-xl text-muted-foreground font-medium text-sm leading-relaxed">
            Design custom enterprise nodes and establish trust boundaries. 
            Saved privately to your user profile.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100 mr-2">
             <Button variant="ghost" size="sm" onClick={() => applyTemplate("star")} className="h-8 text-[10px] font-black"><GitBranch className="mr-1 h-3 w-3"/> STAR</Button>
             <Button variant="ghost" size="sm" onClick={() => applyTemplate("mesh")} className="h-8 text-[10px] font-black"><GitMerge className="mr-1 h-3 w-3"/> MESH</Button>
             <Button variant="ghost" size="sm" onClick={() => applyTemplate("bus")} className="h-8 text-[10px] font-black"><Square className="mr-1 h-3 w-3"/> BUS</Button>
             <Button variant="ghost" size="sm" onClick={() => applyTemplate("ring")} className="h-8 text-[10px] font-black"><Circle className="mr-1 h-3 w-3"/> RING</Button>
          </div>
          <Button variant="outline" onClick={() => setShowGuide(!showGuide)} className="border-slate-200 h-10 px-4">
             <HelpCircle className="mr-2 h-4 w-4" /> {showGuide ? "Hide Guide" : "Show Setup Guide"}
          </Button>
          <Button onClick={saveTopology} className="bg-black text-white px-8 h-10 font-bold rounded-lg shadow-saas hover:bg-slate-800">
            <Save className="mr-2 h-4 w-4" /> Sync Infrastructure
          </Button>
        </div>
      </div>

      {showGuide && (
        <Card className="border-none bg-slate-50 rounded-3xl p-6 relative overflow-hidden">
           <div className="flex gap-6">
              <div className="bg-white p-4 rounded-2xl h-fit shadow-sm border border-slate-100">
                 <Info className="h-6 w-6 text-black" />
              </div>
              <div className="space-y-4 flex-1">
                 <h2 className="text-lg font-bold">Building a Multi-Path Infrastructure</h2>
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                       <span className="text-[10px] font-black bg-black text-white px-2 py-0.5 rounded">STEP 01</span>
                       <p className="text-xs font-semibold text-slate-700">Add critical nodes (Server, DB, Firewall) to the registry.</p>
                    </div>
                    <div className="space-y-2">
                       <span className="text-[10px] font-black bg-black text-white px-2 py-0.5 rounded">STEP 02</span>
                       <p className="text-xs font-semibold text-slate-700">Link nodes together using the 'Trust Boundary' tool.</p>
                    </div>
                    <div className="space-y-2">
                       <span className="text-[10px] font-black bg-black text-white px-2 py-0.5 rounded">STEP 03</span>
                       <p className="text-xs font-semibold text-slate-700">Click 'Sync' to generate the live simulation graph.</p>
                    </div>
                 </div>
                 <p className="text-[10px] text-slate-400 font-bold uppercase italic">Important: Ensure all paths lead back to 'Internet' to enable external attack simulations.</p>
              </div>
           </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Node Configuration */}
        <div className="space-y-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-[#9CA3AF] flex items-center gap-2">
            <Server className="h-4 w-4" /> Device Hub
          </h2>
          
          <div className="space-y-4 bg-white p-6 border border-slate-100 rounded-2xl shadow-saas">
            <div className="flex gap-2">
              <Input 
                placeholder="ID (e.g. CORE-FW)" 
                value={newNode.id}
                onChange={(e) => setNewNode({...newNode, id: e.target.value.toUpperCase()})}
                className="border-none bg-slate-50 font-bold placeholder:text-slate-300 h-11 rounded-xl"
              />
              <select 
                className="bg-white border border-slate-200 px-3 rounded-xl font-bold text-[10px] uppercase h-11 outline-none"
                value={newNode.type}
                onChange={(e) => setNewNode({...newNode, type: e.target.value})}
              >
                <option value="server">Server</option>
                <option value="database">DB Cluster</option>
                <option value="firewall">Firewall</option>
                <option value="router">Router</option>
                <option value="iot">IoT / Edge</option>
                <option value="load-balancer">Load Balancer</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                  <span>Asset Value</span>
                  <span className="text-black">{newNode.asset}/10</span>
                </div>
                <input 
                  type="range" min="1" max="10" 
                  value={newNode.asset} 
                  onChange={(e) => setNewNode({...newNode, asset: parseInt(e.target.value)})}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-black"
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                   <span>Vulnerability</span>
                   <span className="text-black">{newNode.vulnerability}/10</span>
                </div>
                <input 
                  type="range" min="1" max="10" 
                  value={newNode.vulnerability} 
                  onChange={(e) => setNewNode({...newNode, vulnerability: parseInt(e.target.value)})}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>
            </div>
            
            <Button onClick={addNode} className="w-full bg-black text-white font-bold h-11 rounded-xl mt-2">Add Device to Registry</Button>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
            {nodes.map(node => (
              <div key={node.id} className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between group hover:border-slate-300 transition-all shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl group-hover:bg-black group-hover:text-white transition-all">
                    {getNodeIcon(node.type)}
                  </div>
                  <div>
                    <div className="font-bold text-sm tracking-tight">{node.id}</div>
                    <div className="text-[10px] font-black text-[#9CA3AF] uppercase">{node.type} // ASSET VALUE: {node.asset}/10</div>
                  </div>
                </div>
                <button 
                  onClick={() => setNodes(nodes.filter(n => n.id !== node.id))} 
                  className={cn("text-slate-200 hover:text-red-500 transition-colors", node.id === 'Internet' && 'hidden')}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Edge Configuration */}
        <div className="space-y-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-[#9CA3AF] flex items-center gap-2">
            <Shield className="h-4 w-4" /> Connection Linker
          </h2>

          <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-saas space-y-4">
            <div className="flex gap-2">
              <select 
                className="flex-1 bg-slate-50 border border-slate-100 px-3 rounded-xl font-bold text-[10px] uppercase h-11"
                value={newEdge.source}
                onChange={(e) => setNewEdge({...newEdge, source: e.target.value})}
              >
                <option value="">SOURCE NODE</option>
                {nodes.map(n => <option key={n.id} value={n.id}>{n.id}</option>)}
              </select>
              <div className="flex items-center px-2">
                 <ChevronRight className="h-4 w-4 text-slate-300" />
              </div>
              <select 
                className="flex-1 bg-slate-50 border border-slate-100 px-3 rounded-xl font-bold text-[10px] uppercase h-11"
                value={newEdge.target}
                onChange={(e) => setNewEdge({...newEdge, target: e.target.value})}
              >
                <option value="">TARGET NODE</option>
                {nodes.map(n => <option key={n.id} value={n.id}>{n.id}</option>)}
              </select>
            </div>
            <Button onClick={addEdge} className="w-full bg-black text-white font-bold h-11 rounded-xl">Initialize Tunnel</Button>
          </div>

          <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
            {edges.map((edge, i) => (
              <div key={i} className="p-4 bg-white border border-slate-100 border-dashed rounded-2xl flex items-center justify-between group hover:border-slate-300 transition-all">
                <div className="flex items-center gap-3">
                   <div className="h-2 w-2 rounded-full bg-slate-200 group-hover:bg-slate-800 transition-colors" />
                   <span className="font-bold text-[11px] uppercase tracking-tighter">{edge.source}</span>
                   <div className="h-[1px] w-8 bg-slate-100" />
                   <span className="font-bold text-[11px] uppercase tracking-tighter">{edge.target}</span>
                </div>
                <button onClick={() => setEdges(edges.filter((_, idx) => idx !== i))} className="text-slate-200 hover:text-red-500 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
