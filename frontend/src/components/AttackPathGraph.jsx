"use client"

import { useEffect, useMemo, useState } from "react"

export default function AttackPathGraph({
  attackPath = [],
  nodesData = [],
  edgesData = [],
  speed = 700,
}) {
  const [active, setActive] = useState(-1)
  const [playing, setPlaying] = useState(true)

  /* -----------------------------
     Responsive sizing
  ----------------------------- */
  const isMobile =
    typeof window !== "undefined" && window.innerWidth < 640

  const BASE_NODE_R = isMobile ? 30 : 35
  const PULSE_R = isMobile ? 56 : 66
  const INNER_R = isMobile ? 12 : 15
  const FONT_SIZE = isMobile ? 16 : 22

  /* -----------------------------
     Lookup maps
  ----------------------------- */
  const nodeMap = useMemo(() => {
    const map = {}
    nodesData.forEach(n => {
      map[n.id] = n
    })
    return map
  }, [nodesData])

  const edgeMap = useMemo(() => {
    const map = {}
    edgesData.forEach(e => {
      map[`${e.source}-${e.target}`] = e
      map[`${e.target}-${e.source}`] = e
    })
    return map
  }, [edgesData])

  /* -----------------------------
     ML probability → visuals
  ----------------------------- */
  const getNodeColor = (id) => {
    const p = nodeMap[id]?.compromise_probability ?? 0
    if (p > 0.7) return "#ef4444"   // High
    if (p > 0.4) return "#f59e0b"   // Medium
    return "#3b82f6"               // Low
  }

  const getNodeGlow = (id) => {
    const p = nodeMap[id]?.compromise_probability ?? 0
    if (p > 0.7) return "url(#glow-high)"
    if (p > 0.4) return "url(#glow-medium)"
    return "url(#glow-low)"
  }

  const getNodeRadius = (id) => {
    const asset = nodeMap[id]?.asset || 5
    return BASE_NODE_R + asset
  }

  const getEdgeWidth = (from, to) => {
    const cost = edgeMap[`${from}-${to}`]?.attack_cost ?? 4
    if (cost < 3) return 2
    if (cost < 6) return 4
    return 6
  }

  /* -----------------------------
     Animation logic
  ----------------------------- */
  useEffect(() => {
    if (!playing || attackPath.length === 0) return

    let i = 0
    setActive(-1)

    const timer = setInterval(() => {
      setActive(i)
      i++
      if (i >= attackPath.length) {
        clearInterval(timer)
        setPlaying(false)
      }
    }, speed)

    return () => clearInterval(timer)
  }, [playing, attackPath, speed])

  /* -----------------------------
     Layout calculation
  ----------------------------- */
  const nodes = useMemo(() => {
    const width = 900
    const height = 360
    const padding = isMobile ? 60 : 90
    const usable = width - padding * 2

    return attackPath.map((label, i) => {
      const p = i / Math.max(attackPath.length - 1, 1)
      return {
        label,
        x: padding + usable * p,
        y:
          height / 2 +
          Math.sin(p * Math.PI * 1.5) * (isMobile ? 50 : 80),
      }
    })
  }, [attackPath, isMobile])

  return (
    <div className="relative w-full">
      {/* Replay */}
      <button
        onClick={() => setPlaying(true)}
        className="absolute top-2 right-2 z-10 px-3 py-1.5 text-xs sm:text-sm rounded-lg border bg-background hover:bg-accent"
      >
        Replay
      </button>

     <div className="rounded-xl border border-slate-800 bg-slate-900/60 backdrop-blur overflow-hidden">
       <svg
    viewBox="0 0 900 360"
    className="w-full h-[240px] sm:h-[300px] md:h-[360px]"
    style={{
      background:
        "radial-gradient(ellipse at center, #0f172a 0%, #020617 100%)",
    }}
  >
          {/* -----------------------------
             GLOW DEFINITIONS
          ----------------------------- */}
          <defs>
            <filter id="glow-high" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="8" />
            </filter>

            <filter id="glow-medium" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>

            <filter id="glow-low" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>

          {/* -----------------------------
             EDGES
          ----------------------------- */}
          {nodes.slice(0, -1).map((n, i) => {
            const next = nodes[i + 1]
            const midX = (n.x + next.x) / 2
            const d = `M ${n.x} ${n.y}
                       Q ${midX} ${n.y - (isMobile ? 30 : 40)}
                       ${next.x} ${next.y}`

            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={
                  i < active
                    ? getNodeColor(next.label)
                    : "hsl(var(--border))"
                }
                strokeWidth={getEdgeWidth(n.label, next.label)}
                strokeDasharray={i === active - 1 ? "8 5" : "none"}
                className="transition-all duration-500"
              />
            )
          })}

          {/* -----------------------------
             NODES
          ----------------------------- */}
          {nodes.map((n, i) => {
            const isActive = i <= active
            const isCurrent = i === active
            const color = getNodeColor(n.label)
            const ipCount = nodeMap[n.label]?.ips?.length || 0

            return (
              <g key={i}>
                {/* Pulse */}
                {isCurrent && (
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={PULSE_R}
                    fill={color}
                    opacity="0.18"
                    className="animate-pulse"
                  />
                )}

                {/* Main node */}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={getNodeRadius(n.label)}
                  fill={isActive ? "rgba(0,0,0,0.35)" : "hsl(var(--card))"}
                  stroke={isActive ? color : "hsl(var(--border))"}
                  strokeWidth="3"
                  filter={isActive ? getNodeGlow(n.label) : undefined}
                />

                {/* Inner dot */}
                {isActive && (
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={INNER_R}
                    fill={color}
                  />
                )}

                {/* Label */}
                <text
                  x={n.x}
                  y={n.y + getNodeRadius(n.label) + 24}
                  textAnchor="middle"
                  fontSize={FONT_SIZE}
                  className={
                    isActive
                      ? "fill-foreground font-medium"
                      : "fill-muted-foreground"
                  }
                >
                  {n.label}
                </text>

                {/* IP count (PCAP backed) */}
                {ipCount > 0 && (
                  <text
                    x={n.x}
                    y={n.y + getNodeRadius(n.label) + 44}
                    textAnchor="middle"
                    fontSize={FONT_SIZE - 6}
                    className="fill-muted-foreground"
                  >
                    {ipCount} IP{ipCount > 1 ? "s" : ""}
                  </text>
                )}

                {/* S / index / E */}
                <text
                  x={n.x}
                  y={n.y}
                  dy="0.35em"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize={FONT_SIZE}
                  fontWeight="700"
                >
                  {i === 0
                    ? "S"
                    : i === nodes.length - 1
                    ? "E"
                    : i}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Progress */}
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${((active + 1) / attackPath.length) * 100}%`,
              backgroundColor:
                active >= 0
                  ? getNodeColor(
                      attackPath[Math.min(active, attackPath.length - 1)]
                    )
                  : "#3b82f6",
            }}
          />
        </div>
        <span className="text-xs sm:text-sm text-muted-foreground">
          {active + 1} / {attackPath.length}
        </span>
      </div>
    </div>
  )
}
