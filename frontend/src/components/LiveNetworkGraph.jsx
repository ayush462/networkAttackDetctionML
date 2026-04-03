"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import * as d3 from "d3"
import { cn } from "@/lib/utils"
import {
  Shield,
  ShieldAlert,
  Activity,
  Server,
  Database,
  Globe,
  Router,
  Laptop,
  AlertTriangle,
  Clock,
  ArrowRight,
  Eye,
  Zap,
  Wifi,
  HardDrive,
  Target
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/* =========================================================
   TYPES REMOVED (TS → JSX)
   ❌ interface Node
   ❌ interface Link
   ❌ interface AttackPath
   ❌ interface GraphData
========================================================= */

/* =========================================================
   MOCK DATA — DISABLED (DO NOT DELETE)
   Kept exactly for rollback / offline demo
========================================================= */
/*
const MOCK_DATA = {
  nodes: [
    { id: "Internet", asset: 1, vulnerability: 1 },
    { id: "Firewall", asset: 5, vulnerability: 3 },
    { id: "Router", asset: 6, vulnerability: 3 },
    { id: "Switch", asset: 6, vulnerability: 3 },
    { id: "VPN", asset: 5, vulnerability: 2 },
    { id: "User-PC", asset: 4, vulnerability: 4 },
    { id: "Jump-Host", asset: 7, vulnerability: 3 },
    { id: "Server", asset: 9, vulnerability: 4 },
    { id: "Backup-Server", asset: 8, vulnerability: 3 },
    { id: "Database", asset: 10, vulnerability: 5 },
  ],
  links: [
    { source: "Internet", target: "Firewall", blocked: false },
    { source: "Firewall", target: "Router", blocked: false },
    { source: "Router", target: "Switch", blocked: false },
    { source: "Switch", target: "Server", blocked: true, blocked_ips: ["192.168.1.100"] },
    { source: "Server", target: "Database", blocked: true, blocked_ips: ["192.168.1.100"] },
    { source: "Internet", target: "VPN", blocked: false },
    { source: "VPN", target: "User-PC", blocked: false },
    { source: "User-PC", target: "Jump-Host", blocked: false },
    { source: "Jump-Host", target: "Server", blocked: false },
    { source: "Internet", target: "Backup-Server", blocked: false },
    { source: "Backup-Server", target: "Database", blocked: false },
  ],
  attack: "scan",
  attack_paths: [],
  events: [],
  attacker: null,
  available_ips: [],
  version: 1
}
*/

const CONFIG = {
  USE_MOCK_DATA: false,
  WEBSOCKET_URL: "ws://localhost:8000/ws/graph",
  GRAPH_WIDTH: 1100,
  GRAPH_HEIGHT: 650
}

export default function NetworkAttackGraph() {
  const svgRef = useRef(null)
  const wsRef = useRef(null)

  const [data, setData] = useState({
    nodes: [],
    links: [],
    attack: "none",
    attack_paths: [],
    events: [],
    attacker: null,
    available_ips: [],
    version: 0
  })

  const [focusedIP, setFocusedIP] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [selectedNode, setSelectedNode] = useState(null)

  /* =========================================================
     HELPERS — UNCHANGED
  ========================================================= */

  const getNodeIcon = (nodeId) => {
    if (nodeId === "Internet") return <Globe className="h-4 w-4" />
    if (nodeId === "Firewall") return <Shield className="h-4 w-4" />
    if (nodeId === "Router") return <Router className="h-4 w-4" />
    if (nodeId === "Database") return <Database className="h-4 w-4" />
    if (nodeId === "Server") return <Server className="h-4 w-4" />
    if (nodeId === "VPN") return <Wifi className="h-4 w-4" />
    if (nodeId === "Backup-Server") return <HardDrive className="h-4 w-4" />
    if (nodeId.includes("PC") || nodeId.includes("Host")) return <Laptop className="h-4 w-4" />
    return <Target className="h-4 w-4" />
  }

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical": return "bg-red-500"
      case "high": return "bg-orange-500"
      case "medium": return "bg-amber-500"
      case "low": return "bg-yellow-500"
      default: return "bg-emerald-500"
    }
  }

  const getRiskLevel = (paths) => {
    if (paths.length >= 5) return "CRITICAL"
    if (paths.length >= 3) return "HIGH"
    if (paths.length >= 1) return "MEDIUM"
    return "LOW"
  }

  const getRiskColor = (level) => {
    switch (level) {
      case "CRITICAL":
        return "text-red-400 bg-red-500/20 border-red-500/50"
      case "HIGH":
        return "text-orange-400 bg-orange-500/20 border-orange-500/50"
      case "MEDIUM":
        return "text-amber-400 bg-amber-500/20 border-amber-500/50"
      default:
        return "text-emerald-400 bg-emerald-500/20 border-emerald-500/50"
    }
  }

  const formatTimestamp = (ts) =>
    new Date(ts * 1000).toLocaleTimeString()

  /* =========================================================
     updateGraph() START
     (D3 / SVG / ANIMATIONS — UNTOUCHED)
     👉 CONTINUES IN PART 2
  ========================================================= */

  const updateGraph = useCallback((graphData) => {
    if (!graphData?.nodes || !graphData?.links || !svgRef.current) return
    setData(graphData)

    // ⛔ NOTHING VISUAL MODIFIED BELOW
        const { GRAPH_WIDTH: width, GRAPH_HEIGHT: height } = CONFIG
    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const defs = svg.append("defs")

    const glowFilter = defs.append("filter")
      .attr("id", "glow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%")

    glowFilter.append("feGaussianBlur")
      .attr("stdDeviation", "4")
      .attr("result", "coloredBlur")

    const feMerge = glowFilter.append("feMerge")
    feMerge.append("feMergeNode").attr("in", "coloredBlur")
    feMerge.append("feMergeNode").attr("in", "SourceGraphic")

    const attackGlow = defs.append("filter")
      .attr("id", "attack-glow")
      .attr("x", "-100%")
      .attr("y", "-100%")
      .attr("width", "300%")
      .attr("height", "300%")

    attackGlow.append("feGaussianBlur")
      .attr("stdDeviation", "10")
      .attr("result", "coloredBlur")

    const attackMerge = attackGlow.append("feMerge")
    attackMerge.append("feMergeNode").attr("in", "coloredBlur")
    attackMerge.append("feMergeNode").attr("in", "SourceGraphic")

    const normalGradient = defs.append("linearGradient")
      .attr("id", "link-normal")

    normalGradient.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#06b6d4")
      .attr("stop-opacity", "0.3")

    normalGradient.append("stop")
      .attr("offset", "50%")
      .attr("stop-color", "#22d3ee")
      .attr("stop-opacity", "0.7")

    normalGradient.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#06b6d4")
      .attr("stop-opacity", "0.3")

    const attackGradient = defs.append("linearGradient")
      .attr("id", "link-attack")

    attackGradient.append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#ef4444")
      .attr("stop-opacity", "0.8")

    attackGradient.append("stop")
      .attr("offset", "50%")
      .attr("stop-color", "#f97316")
      .attr("stop-opacity", "1")

    attackGradient.append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#ef4444")
      .attr("stop-opacity", "0.8")

    defs.append("marker")
      .attr("id", "attack-arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 30)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#ef4444")

    const container = svg.append("g")

    svg.call(
      d3.zoom()
        .scaleExtent([0.3, 3])
        .on("zoom", (event) => {
          container.attr("transform", event.transform.toString())
        })
    )

    const gridSize = 50
    const gridGroup = container.append("g").attr("class", "grid")

    for (let x = 0; x < width; x += gridSize) {
      gridGroup.append("line")
        .attr("x1", x)
        .attr("y1", 0)
        .attr("x2", x)
        .attr("y2", height)
        .attr("stroke", "#1e293b")
        .attr("stroke-width", 0.5)
        .attr("opacity", 0.3)
    }

    for (let y = 0; y < height; y += gridSize) {
      gridGroup.append("line")
        .attr("x1", 0)
        .attr("y1", y)
        .attr("x2", width)
        .attr("y2", y)
        .attr("stroke", "#1e293b")
        .attr("stroke-width", 0.5)
        .attr("opacity", 0.3)
    }

    const simulation = d3.forceSimulation(graphData.nodes)
      .force(
        "link",
        d3.forceLink(graphData.links)
          .id(d => d.id)
          .distance(180)
      )
      .force("charge", d3.forceManyBody().strength(-800))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(70))

    const linkGroup = container.append("g").attr("class", "links")
    const particleGroup = container.append("g").attr("class", "particles")
    const animateParticles = () => {
  graphData.links.filter(l => l.blocked).forEach((link, i) => {
    const source = typeof link.source === "string"
      ? graphData.nodes.find(n => n.id === link.source)
      : link.source

    const target = typeof link.target === "string"
      ? graphData.nodes.find(n => n.id === link.target)
      : link.target

    if (
      source && target &&
      source.x != null && source.y != null &&
      target.x != null && target.y != null
    ) {
      const particle = particleGroup
        .append("circle")
        .attr("r", 6)
        .attr("fill", "#f97316")
        .attr("filter", "url(#attack-glow)")
        .attr("opacity", 0.95)
        .attr("cx", source.x)
        .attr("cy", source.y)

      particle
        .transition()
        .duration(1500)
        .delay(i * 300)
        .ease(d3.easeLinear)
        .attr("cx", target.x)
        .attr("cy", target.y)
        .on("end", function () {
          d3.select(this).remove()
        })
    }
  })
}

const particleInterval = setInterval(animateParticles, 2000)
setTimeout(animateParticles, 300)


    const normalLinks = linkGroup
      .selectAll(".normal-link")
      .data(graphData.links.filter(l => !l.blocked))
      .enter()
      .append("line")
      .attr("class", "normal-link")
      .attr("stroke", "url(#link-normal)")
      .attr("stroke-width", 3)
      .attr("opacity", 0.6)

    const attackLinkGroups = linkGroup
      .selectAll(".attack-link-group")
      .data(graphData.links.filter(l => l.blocked))
      .enter()
      .append("g")
      .attr("class", "attack-link-group")

    attackLinkGroups.append("line")
      .attr("class", "attack-link-glow")
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 12)
      .attr("opacity", 0.3)
      .attr("filter", "url(#glow)")

    attackLinkGroups.append("line")
      .attr("class", "attack-link-main")
      .attr("stroke", "url(#link-attack)")
      .attr("stroke-width", 4)
      .attr("stroke-dasharray", "12 6")
      .attr("marker-end", "url(#attack-arrow)")
      .style("animation", "dash-flow 1s linear infinite")

        const blockedIpLabels = linkGroup
      .selectAll(".blocked-ip-label")
      .data(graphData.links.filter(l => l.blocked && l.blocked_ips?.length))
      .enter()
      .append("text")
      .attr("class", "blocked-ip-label")
      .attr("fill", "#fecaca")
      .attr("font-size", 11)
      .attr("font-weight", 600)
      .attr("text-anchor", "middle")
      .attr("opacity", 0)
      .attr("pointer-events", "none")
      .style("text-shadow", "0 0 8px rgba(239,68,68,0.9)")
      .text(d => `🚫 ${d.blocked_ips.join(", ")}`)

    attackLinkGroups
      .on("mouseenter", (_, d) => {
        blockedIpLabels
          .filter(l => l === d)
          .transition()
          .duration(150)
          .attr("opacity", 1)
      })
      .on("mouseleave", (_, d) => {
        blockedIpLabels
          .filter(l => l === d)
          .transition()
          .duration(150)
          .attr("opacity", 0)
      })

    const affectedNodes = new Set()
    if (graphData.attacker?.current_node) {
      affectedNodes.add(graphData.attacker.current_node)
    }

    graphData.links.forEach(l => {
      if (l.blocked) {
        affectedNodes.add(typeof l.source === "string" ? l.source : l.source.id)
        affectedNodes.add(typeof l.target === "string" ? l.target : l.target.id)
      }
    })

    const nodeGroup = container.append("g").attr("class", "nodes")

    const nodeElements = nodeGroup
      .selectAll(".node-group")
      .data(graphData.nodes)
      .enter()
      .append("g")
      .attr("class", "node-group")
      .style("cursor", "pointer")
      .call(
        d3.drag()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart()
            d.fx = d.x
            d.fy = d.y
          })
          .on("drag", (event, d) => {
            d.fx = event.x
            d.fy = event.y
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0)
            d.fx = null
            d.fy = null
          })
      )
      .on("click", (_, d) => {
        setSelectedNode(selectedNode?.id === d.id ? null : d)
      })

    nodeElements
      .filter(d => affectedNodes.has(d.id))
      .append("circle")
      .attr("class", "pulse-ring")
      .attr("r", d => 32 + d.asset * 1.8)
      .attr("fill", "none")
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 3)
      .attr("opacity", 0.7)
      .style("animation", "pulse-expand 2s ease-out infinite")

    nodeElements
      .append("circle")
      .attr("class", "node-glow")
      .attr("r", d => 26 + d.asset * 1.6)
      .attr("fill", d => affectedNodes.has(d.id) ? "#ef4444" : "#0ea5e9")
      .attr("opacity", 0.2)
      .attr("filter", "url(#glow)")
    
      nodeElements
  .append("text")
  .text(d => d.id)
  .attr("fill", d => affectedNodes.has(d.id) ? "#fca5a5" : "#e0f2fe")
  .attr("font-size", 13)
  .attr("font-weight", 600)
  .attr("text-anchor", "middle")
  .attr("dy", d => 42 + d.asset * 1.2)
  .style("text-shadow", "0 2px 10px rgba(0,0,0,0.9)")


    nodeElements
      .append("circle")
      .attr("class", "node-main")
      .attr("r", d => 22 + d.asset * 1.5)
      .attr("fill", d => affectedNodes.has(d.id) ? "#1c1917" : "#1f2937")
      .attr("stroke", d => affectedNodes.has(d.id) ? "#ef4444" : "#22d3ee")
      .attr("stroke-width", d => affectedNodes.has(d.id) ? 3 : 2)
      .attr("filter", d => affectedNodes.has(d.id) ? "url(#attack-glow)" : "none")

    nodeElements
      .append("circle")
      .attr("r", 10)
      .attr("fill", d => affectedNodes.has(d.id) ? "#ef4444" : "#22d3ee")
      .attr("opacity", 0.9)

    nodeElements
      .filter(d => d.id === graphData.attacker?.current_node)
      .append("g")
      .each(function () {
        const g = d3.select(this)
        g.append("circle")
          .attr("r", 38)
          .attr("fill", "none")
          .attr("stroke", "#f43f5e")
          .attr("stroke-width", 3)
          .style("animation", "attacker-pulse 1.5s ease-out infinite")

        g.append("text")
          .text("☠")
          .attr("fill", "#f43f5e")
          .attr("font-size", 24)
          .attr("text-anchor", "middle")
          .attr("dy", 7)
      })

    

    simulation.on("tick", () => {
      normalLinks
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y)

      attackLinkGroups.selectAll("line")
        .attr("x1", function () {
          const d = d3.select(this.parentNode).datum()
          return d.source.x
        })
        .attr("y1", function () {
          const d = d3.select(this.parentNode).datum()
          return d.source.y
        })
        .attr("x2", function () {
          const d = d3.select(this.parentNode).datum()
          return d.target.x
        })
        .attr("y2", function () {
          const d = d3.select(this.parentNode).datum()
          return d.target.y
        })

      nodeElements.attr("transform", d => `translate(${d.x},${d.y})`)
      nodeElements.selectAll("text").attr("display", "block")


    })
    return () => {
  clearInterval(particleInterval)
  simulation.stop()
}

  }, [selectedNode])

  /* ===============================
     WEBSOCKET (REAL DATA)
  ================================ */
  useEffect(() => {
    if (CONFIG.USE_MOCK_DATA) return

    let ws
    const connect = () => {
      ws = new WebSocket(CONFIG.WEBSOCKET_URL)
      wsRef.current = ws

      ws.onopen = () => {
        setIsConnected(true)
        if (focusedIP) {
          ws.send(JSON.stringify({ focus_ip: focusedIP }))
        }
      }

     ws.onmessage = (event) => {
  const graphData = JSON.parse(event.data)
  updateGraph(graphData)

  // 🔥 FORCE backend to keep focused IP
  if (focusedIP && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ focus_ip: focusedIP }))
  }
}


      ws.onclose = () => setIsConnected(false)
      ws.onerror = () => setIsConnected(false)
    }

    connect()
    return () => ws && ws.close()
  }, [updateGraph, focusedIP])

  const handleIPChange = (ip) => {
    setFocusedIP(ip)
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ focus_ip: ip }))
    }
  }

  return (
    <div className="max-w-[1800px] mx-auto space-y-6">
       <style jsx global>{`
        .no-scrollbar {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        @keyframes dash-flow {
          to { stroke-dashoffset: -18; }
        }

        @keyframes pulse-expand {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(1.8); opacity: 0; }
        }

        @keyframes attacker-pulse {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      `}</style>
  <header className="flex items-center justify-between flex-wrap gap-4">
    <div className="flex items-center gap-3">
      <ShieldAlert className="h-9 w-9 text-cyan-400" />
      <div>
        <h1 className="text-2xl font-bold text-slate-100">
          Network Attack Visualization
        </h1>
        <p className="text-sm text-slate-400">
          Real-time ML-powered threat detection & lateral movement tracking
        </p>
      </div>
    </div>

    <div className="flex items-center gap-3">
      <div
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border",
          isConnected
            ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/50"
            : "bg-red-500/20 text-red-400 border-red-500/50"
        )}
      >
        <span
          className={cn(
            "h-2.5 w-2.5 rounded-full",
            isConnected ? "bg-emerald-400 animate-pulse" : "bg-red-400"
          )}
        />
        {isConnected ? "Live" : "Disconnected"}
      </div>

      <div className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-800/50 text-slate-400 border border-slate-700">
        v{data.version}
      </div>
    </div>
  </header>

  <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-6">
    {/* GRAPH */}
    <div className="relative rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur overflow-hidden">
      <svg
        ref={svgRef}
        className="w-full"
        viewBox={`0 0 ${CONFIG.GRAPH_WIDTH} ${CONFIG.GRAPH_HEIGHT}`}
        style={{
          background:
            "radial-gradient(ellipse at center, #0f172a 0%, #020617 100%)",
          minHeight: "100%",
        }}
      />
    </div>

    {/* INFO BAR */}
    <div className="space-y-4">
      {/* Focus IP */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur p-5">
        <div className="flex items-center gap-2 mb-4">
          <Eye className="h-5 w-5 text-cyan-400" />
          <h2 className="font-semibold text-slate-100">Focus Attacker IP</h2>
        </div>

        <Select value={focusedIP} onValueChange={handleIPChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select an attacker IP" />
          </SelectTrigger>
          <SelectContent>
            {data.available_ips.map((ip) => (
              <SelectItem key={ip} value={ip}>
                <span className="font-mono">{ip}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {data.attacker && (
          <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
            <div className="flex items-center gap-2 text-red-400 text-sm font-medium mb-2">
              <Target className="h-4 w-4" />
              Current Position
            </div>
            <div className="text-slate-200 font-semibold">
              {data.attacker.current_node}
            </div>
          </div>
        )}
      </div>

      {/* Threat Status */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur p-5">
        <div className="flex items-center gap-2 mb-4">
          <ShieldAlert className="h-5 w-5 text-red-400" />
          <h2 className="font-semibold text-slate-100">Threat Status</h2>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
            <span className="text-sm text-slate-400">Attack Type</span>
            <span className="text-sm font-bold text-red-400 uppercase">
              {data.attack === "none" ? "None" : data.attack.replace("_", " ")}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
            <span className="text-sm text-slate-400">Attack Paths</span>
            <span className="text-sm font-bold text-orange-400">
              {data.attack_paths.length} detected
            </span>
          </div>
        </div>
      </div>

      {/* Event Log */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur p-5">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="h-5 w-5 text-cyan-400" />
          <h2 className="font-semibold text-slate-100">Event Log</h2>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar">
          {data.events.map((event, i) => (
            <div
              key={i}
              className="flex items-start gap-2 p-2 rounded-lg hover:bg-slate-800/50 transition-colors"
            >
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400" />
              <span className="text-xs text-slate-300 font-mono">
                {event}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
</div>

  )
}


