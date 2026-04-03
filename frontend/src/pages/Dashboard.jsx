"use client"

import { useEffect, useState, useRef } from "react"
import { getAnalysis } from "../services/api"
import { Card, CardContent } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { 
  ShieldCheck, 
  Crosshair, 
  AlertTriangle, 
  Activity, 
  Database, 
  Lock, 
  Network, 
  RefreshCcw,
  ArrowUpRight,
  Upload,
  TerminalSquare
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "../components/ui/button"
import { cn } from "@/lib/utils"
import EnterpriseNetworkGraph from "../components/EnterpriseNetworkGraph"

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [liveGraph, setLiveGraph] = useState({ nodes: [], links: [] })
  
  const logEndRef = useRef(null)
  const socketRef = useRef(null)
  
  // Dashboard Overhaul: Direct Logs & Upload State
  const [logs, setLogs] = useState([])
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleNodeAction = (node) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        if (node.isolated) {
            toast.info(`NODE ${node.id} ALREADY SEQUESTERED`)
            return;
        }
        
        socketRef.current.send(JSON.stringify({ 
            command: "isolate", 
            node_id: node.id 
        }));
        
        toast.warning(`EMERGENCY_DEFENSE: Isolation protocol initiated for ${node.id}`, {
            description: "Cutting all logical links to this asset."
        });
    }
  }

  const handleUpload = async () => {
    if (!file) return toast.error("NO_INGESTION_STREAM_SELECTED")
    setUploading(true)
    
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("http://localhost:5000/api/upload-logs", {
        method: "POST",
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` },
        body: formData
      })

      if (res.ok) {
        toast.success("TELEMETRY INGESTED: LIVE ATTACK IN PROGRESS")
        setFile(null)
      } else {
        toast.error("INGESTION_REJECTED")
      }
    } catch (err) {
      toast.error("UPSTREAM_CONNECTION_FAILED")
    } finally {
      setTimeout(() => setUploading(false), 1000)
    }
  }

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAnalysis()
      setData(res)
    } catch (err) {
      console.error(err)
      const status = err.response?.status
      if (status === 401 || status === 403) {
         setError("SESSION_EXPIRED: Please relogin.")
      } else {
         setError("UPSTREAM_OFFLINE")
      }
      toast.error("MISSION_FAILED: Analysis service unreachable.")
    } finally {
      setLoading(false)
    }
  }

  // =====================================================
  // LIVE WEBSOCKET SYNC
  // =====================================================
  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8000/ws/graph");
    socketRef.current = socket;

    socket.onopen = () => {
      // Identify current user to the simulation engine
      const user = JSON.parse(atob(localStorage.getItem("token").split(".")[1]));
      socket.send(JSON.stringify({ user_id: user.id }));
      console.log("[+] Live Intel Stream Established");
    };

    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      if (payload.nodes && payload.links) {
        setLiveGraph({ 
            nodes: payload.nodes, 
            edges: payload.links // Map Links to Edges for component compatibility
        });
        
        // Detect globally if a node is compromised
        const compromised = payload.nodes.some(n => n.on_attack_path)
      }
      if (payload.logs) {
        setLogs(payload.logs.slice().reverse());
      }
    };

    socket.onerror = () => toast.error("LIVE_INTEL_STREAM_DISRUPTED");
    socket.onclose = () => console.log("[-] Live Intel Stream Closed");

    return () => socket.close();
  }, []);

  // Auto-scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [logs])

  useEffect(() => {
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col h-[70vh] items-center justify-center space-y-4 animate-in fade-in duration-500">
        <div className="relative h-12 w-12">
            <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-black rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest animate-pulse">Synchronizing Threat Intel...</p>
      </div>
    )
  }

  if (error) {
    const isSessionError = error.includes("SESSION_EXPIRED")
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50/50 p-6 text-red-600 animate-in zoom-in duration-300">
        <AlertTriangle className="mb-4 h-12 w-12" />
        <p className="font-bold uppercase tracking-tight text-lg">{error}</p>
        <div className="flex gap-4 mt-6">
            {isSessionError ? (
                <Button 
                    onClick={() => {
                        localStorage.removeItem("token");
                        localStorage.removeItem("user");
                        window.location.href = "/login";
                    }} 
                    className="bg-red-600 text-white hover:bg-red-700 font-bold px-8 h-11 rounded-xl shadow-lg"
                >
                    LOGOUT & RE-AUTHENTICATE
                </Button>
            ) : (
                <Button variant="outline" onClick={fetchData} className="border-red-200 hover:bg-red-100 font-bold h-11 px-8 rounded-xl">
                    RETRY HANDSHAKE
                </Button>
            )}
        </div>
      </div>
    )
  }

  // =====================================================
  // DYNAMIC METRIC CALCULATION (Sync with Live Stream)
  // =====================================================
  const infectedNodes = liveGraph.nodes?.filter(n => n.on_attack_path) || []
  const isUnderAttack = infectedNodes.length > 0
  
  // 1. Target Discovery: Find the highest value node currently under attack
  const liveTarget = infectedNodes.sort((a,b) => b.asset - a.asset)[0]?.id || "N/A"
  const targetNode = isUnderAttack ? liveTarget : (data?.target || "IDLE")

  // 2. Risk Scoring: Calculate risk based on asset density of compromised nodes
  const liveRisk = isUnderAttack ? Math.min(infectedNodes.reduce((acc, n) => acc + (n.asset * 10), 0), 100) : (data?.risk_score || 0)
  const roundedRisk = Math.round(liveRisk)
  const scorePercent = Math.min((roundedRisk / 100) * 100, 100)

  // 3. Severity Logic
  const riskLevel = isUnderAttack ? (roundedRisk > 70 ? "CRITICAL" : "HIGH") : (data?.risk_level || "NONE")

  return (
    <div className={cn(
        "space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-700 max-w-7xl mx-auto p-4 transition-all duration-1000",
        isUnderAttack && "ring-4 ring-offset-8 ring-red-500/20 rounded-3xl"
    )}>
      {isUnderAttack && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            <div className="absolute inset-0 bg-red-500/5 animate-pulse shadow-[inset_0_0_150px_rgba(239,68,68,0.2)]" />
        </div>
      )}

      {uploading && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl flex flex-col items-center space-y-6 max-w-sm text-center border border-slate-100">
                <div className="relative h-20 w-20">
                    <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-red-500 rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-red-500">
                        <Upload className="h-8 w-8" />
                    </div>
                </div>
                <div className="space-y-2">
                    <h3 className="text-xl font-black tracking-tight text-slate-900">Ingesting Telemetry</h3>
                    <p className="text-sm font-medium text-slate-500">Replaying network stream and calibrating threat models in real-time...</p>
                </div>
            </div>
        </div>
      )}
      
      {/* HEADER SECTION (Matches Image 2 Style) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
            <Activity className="h-3 w-3" /> System Overview
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Risk Intel Dashboard</h1>
          <p className="max-w-xl text-muted-foreground font-medium leading-relaxed">
            All enterprise network risk models and automated attack path discovery for your project.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isUnderAttack && (
            <Button 
              onClick={() => {
                if (socketRef.current) {
                  socketRef.current.send(JSON.stringify({ command: "reset" }));
                  toast.success("SIMULATION_TERMINATED: State flushed.");
                }
              }}
              className="h-10 font-black shadow-saas rounded-lg bg-red-600 text-white hover:bg-black transition-all animate-pulse"
            >
              STOP ATTACK
            </Button>
          )}
          
          <Button variant="outline" onClick={fetchData} className="h-10 font-bold shadow-sm rounded-lg flex gap-2">
            <RefreshCcw className="h-3.5 w-3.5" /> Refresh Intel
          </Button>
          <Button className="h-10 font-bold shadow-sm rounded-lg bg-black text-white hover:bg-slate-800">
             Export Data
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Card */}
        <Card className="shadow-saas border-none bg-white p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-[#9CA3AF]">Threat Severity</span>
            <ShieldCheck className="h-4 w-4 text-slate-300" />
          </div>
          <div className="space-y-1">
             <div className={cn("text-6xl font-black tracking-tighter", (riskLevel === 'HIGH' || riskLevel === 'CRITICAL') ? 'text-red-500' : 'text-black')}>
               {riskLevel}
             </div>
             <p className="text-xs font-bold text-muted-foreground">CRITICALITY LEVEL</p>
          </div>
        </Card>

        {/* Target Card */}
        <Card className="shadow-saas border-none bg-white p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-[#9CA3AF]">Critical Target</span>
            <Crosshair className="h-4 w-4 text-slate-300" />
          </div>
          <div className="space-y-1">
             <div className="text-5xl font-black tracking-tighter truncate uppercase italic">
               {targetNode}
             </div>
             <p className="text-xs font-bold text-muted-foreground">ASSET AT RISK</p>
          </div>
        </Card>

        {/* Aggregate Score */}
        <Card className="shadow-saas border-none bg-white p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-[#9CA3AF]">Aggregate Risk</span>
            <Lock className="h-4 w-4 text-slate-300" />
          </div>
          <div className="space-y-3">
              <div className="flex items-end gap-1">
                <span className="text-6xl font-black tracking-tighter">{roundedRisk}</span>
                <span className="text-sm font-bold text-muted-foreground mb-2">/100</span>
              </div>
             <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={cn("h-full transition-all duration-1000", data.risk_score > 70 ? "bg-red-500" : "bg-black")} 
                  style={{ width: `${scorePercent}%` }} 
                />
             </div>
          </div>
        </Card>
      </div>

      {/* LIVE TOPOLOGY & LOGS VIEWPORT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Network Graph */}
        <div className="lg:col-span-2 space-y-4 flex flex-col h-full">
          <div className="flex items-center justify-between">
             <h2 className="text-sm font-black uppercase tracking-widest text-[#9CA3AF] flex items-center gap-2">
               <Network className="h-4 w-4" /> Strategic Topology
             </h2>
             <Badge variant="outline" className="border-slate-100 text-[9px] font-bold text-slate-400">WS_SYNC: LIVE</Badge>
          </div>
          {liveGraph.nodes?.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-white rounded-[2rem] border border-dashed border-slate-200 text-center space-y-4 shadow-sm h-[500px]">
              <div className="h-16 w-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-2">
                 <Network className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-black tracking-tight text-slate-800">No Enterprise Architecture Found</h3>
              <p className="text-sm font-medium text-slate-500 max-w-sm mx-auto">
                Your situational awareness map is currently offline. You must design a network topology to enable the risk intel stream.
              </p>
              <Button onClick={() => window.location.href='/builder'} className="mt-4 bg-black text-white font-bold h-11 px-8 rounded-xl shadow-saas hover:bg-slate-800 transition-all">
                 Initialize Custom Topology
              </Button>
            </div>
          ) : (
             <div className="h-[500px] w-full flex-shrink-0">
                <EnterpriseNetworkGraph 
                nodes={liveGraph.nodes} 
                edges={liveGraph.edges} 
                onNodeClick={handleNodeAction}
              />
             </div>
          )}
        </div>

        {/* Right Column: Live Logs */}
        <div className="lg:col-span-1 space-y-4 flex flex-col h-full">
          <div className="flex items-center justify-between">
             <h2 className="text-sm font-black uppercase tracking-widest text-[#9CA3AF] flex items-center gap-2">
               <TerminalSquare className="h-4 w-4" /> Live Execution Logs
             </h2>
             <div className="flex items-center gap-2">
                {isUnderAttack && (
                    <Badge className="bg-red-500 text-white animate-pulse border-none text-[9px] font-black">HIGH_INTENSITY</Badge>
                )}
                <Badge variant="outline" className="border-slate-100 text-[9px] font-bold bg-slate-50 text-black">
                {logs.length} EVENTS
                </Badge>
             </div>
          </div>
          
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-saas-lg overflow-hidden flex flex-col h-[500px]">
             {/* Header */}
             <div className="bg-slate-50 border-b border-slate-100 p-4 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-[#9CA3AF] tracking-widest">TIMESTAMP / EVENT</span>
                <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></div>
             </div>
             
             {/* Log Stream */}
             <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {logs.length === 0 ? (
                   <div className="text-center text-xs font-bold text-slate-400 py-12 flex flex-col items-center">
                      <TerminalSquare className="h-8 w-8 text-slate-200 mb-2" />
                      Awaiting live telemetry stream...
                   </div>
                ) : (
                   <div className="space-y-3">
                    {logs.map((log, i) => (
                       <div key={i} className="text-xs font-mono border-b border-slate-50 pb-3 last:border-0 hover:bg-slate-50/50 p-2 rounded-lg transition-colors group">
                          <div className="flex items-center justify-between mb-1.5">
                             <span className="text-[9px] text-[#9CA3AF] font-bold tracking-wider">{log.timestamp}</span>
                             <span className={cn("text-[9px] font-black uppercase px-2 py-0.5 rounded border transition-all", {
                                "bg-red-500 text-white border-red-600 animate-pulse shadow-sm": log.level === "CRITICAL" || log.status === "ALERT",
                                "bg-amber-50 text-amber-600 border-amber-100": log.level === "WARN",
                                "bg-green-50 text-green-600 border-green-100": log.status === "SUCCESS",
                                "bg-slate-50 text-slate-600 border-slate-200": !(log.level === "CRITICAL" || log.status === "ALERT" || log.level === "WARN" || log.status === "SUCCESS")
                             })}>
                                {log.level || log.status}
                             </span>
                          </div>
                          <div className={cn("text-slate-800 font-semibold leading-relaxed mb-1", (log.level === "CRITICAL" || log.status === "ALERT") && "text-red-700")} style={{fontFamily: 'Inter, sans-serif'}}>{log.message}</div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                             <div className="h-1 w-1 rounded-full bg-slate-200" /> {log.source}
                          </div>
                       </div>
                    ))}
                    <div ref={logEndRef} />
                   </div>
                )}
             </div>
          </div>
        </div>
      </div>

      {/* DETAILED STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Active Sensor Nodes", value: liveGraph.nodes?.length || 0, icon: Network, change: "+3" },
          { label: "Network Edge Links", value: liveGraph.edges?.length || 0, icon: Activity, change: "0" },
          { label: "Telemetery Volume", value: "2.4 GB/s", icon: Database, change: "-12%" },
          { label: "Encryption Mode", value: "Strict AES", icon: ShieldCheck, change: "MODERN" },
        ].map((stat, i) => (
          <div key={i} className="group p-6 rounded-2xl bg-white border border-transparent hover:border-slate-100 shadow-saas transition-all hover:shadow-saas-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2.5 bg-slate-50 text-black rounded-xl group-hover:bg-black group-hover:text-white transition-all">
                <stat.icon className="h-5 w-5" />
              </div>
              <Badge variant="outline" className="text-[9px] font-black border-slate-100 flex gap-1">
                <ArrowUpRight className="h-2.5 w-2.5" /> {stat.change}
              </Badge>
            </div>
            <div>
              <div className="text-[11px] font-black text-[#9CA3AF] uppercase tracking-widest mb-1">{stat.label}</div>
              <div className="text-2xl font-bold">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
