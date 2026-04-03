import { useEffect, useState } from "react"
import { getAnalysis } from "../services/api"
import { toast } from "sonner"
import { Activity, Network, RefreshCcw } from "lucide-react"
import { Button } from "../components/ui/button"
import EnterpriseNetworkGraph from "../components/EnterpriseNetworkGraph"

export default function Topology() {
  const [data, setData] = useState(null)
  const [liveGraph, setLiveGraph] = useState({ nodes: [], edges: [] })
  const [loading, setLoading] = useState(true)

  // =====================================================
  // STATIC BLUEPRINT FETCH
  // =====================================================
  useEffect(() => {
    const fetchBlueprint = async () => {
      setLoading(true)
      try {
        const res = await fetch("http://localhost:5000/api/topologies", {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const data = await res.json()
        if (data && data.length > 0) {
          const latest = JSON.parse(data[data.length - 1].data);
          // Set all nodes and edges to 'nominal' state for the design view
          const nominalNodes = (latest.nodes || []).map(n => ({ ...n, on_attack_path: false }));
          const nominalEdges = (latest.edges || []).map(e => ({ ...e, on_attack_path: false }));
          setLiveGraph({ nodes: nominalNodes, edges: nominalEdges });
        }
      } catch (err) {
        toast.error("BLUEPRINT_FETCH_INTERRUPTED")
      } finally {
        setLoading(false)
      }
    }
    fetchBlueprint()
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
            <Network className="h-3 w-3" /> Architecture View
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Enterprise Topology</h1>
          <p className="max-w-xl text-muted-foreground font-medium text-sm leading-relaxed">
            Real-time interactive node mapping and asset risk distribution. 
            Highlighting shortest attack paths from the Internet.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-10 font-bold border-slate-200">
             <RefreshCcw className="mr-2 h-4 w-4" /> Reset Layout
          </Button>
        </div>
      </div>

      <div className="relative min-h-[600px]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/50 z-10">
             <div className="h-10 w-10 border-4 border-black border-t-transparent animate-spin rounded-full mb-4" />
             <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Booting Analytics Engine...</p>
          </div>
        ) : liveGraph.nodes?.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-[2rem] border border-dashed border-slate-200 text-center space-y-4 shadow-sm z-10 m-2">
            <div className="h-20 w-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-2 shadow-inner">
               <Network className="h-10 w-10" />
            </div>
            <h3 className="text-2xl font-black tracking-tight text-slate-800">Awaiting Infrastructure Sync</h3>
            <p className="text-sm font-medium text-slate-500 max-w-md mx-auto leading-relaxed">
              The live enterprise topology stream cannot resolve any nodes. A network architect must define the logical boundaries and assets in the builder before analysis begins.
            </p>
            <Button onClick={() => window.location.href='/builder'} className="mt-6 bg-black text-white font-bold h-12 px-10 rounded-xl shadow-saas hover:bg-slate-800 transition-all text-sm">
               Open Architecture Lab
            </Button>
          </div>
        ) : (
          <EnterpriseNetworkGraph nodes={liveGraph.nodes} edges={liveGraph.edges} />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9CA3AF] mb-4">Legend</h3>
            <div className="space-y-3">
               <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                  <span className="text-xs font-bold text-slate-600">Active Risk Path</span>
               </div>
               <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full bg-black" />
                  <span className="text-xs font-bold text-slate-600">Compromised Node</span>
               </div>
               <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full border-2 border-slate-200" />
                  <span className="text-xs font-bold text-slate-600">Secured Asset</span>
               </div>
            </div>
         </div>
         <div className="md:col-span-2 p-6 bg-black text-white rounded-3xl shadow-saas relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
            <div className="flex items-center gap-2 mb-4">
               <Activity className="h-4 w-4 text-emerald-400" />
               <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pathfinding Logic</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-300 font-medium">
               The engine automatically calculates the shortest Dijkstra path from external entry points (Internet) 
               to high-value internal assets. Isolating a node in the path will force the engine to find 
               alternative routes or register a neutralized threat.
            </p>
         </div>
      </div>
    </div>
  )
}
