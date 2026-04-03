import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"
import { ShieldAlert, Globe, MapPin } from "lucide-react"

export default function AttackMap() {
  const svgRef = useRef(null)
  const [attacks, setAttacks] = useState([
    { id: 1, ip: "185.156.74.12", location: "Moscow, RU", coords: [37.6, 55.7], severity: "HIGH" },
    { id: 2, ip: "45.129.33.102", location: "Beijing, CN", coords: [116.4, 39.9], severity: "MEDIUM" },
    { id: 3, ip: "192.168.1.45", location: "Local Network", coords: [-122.4, 37.7], severity: "LOW" },
    { id: 4, ip: "103.21.244.0", location: "Mumbai, IN", coords: [72.8, 19.0], severity: "HIGH" },
  ])

  useEffect(() => {
    const width = 800
    const height = 450

    const svg = d3.select(svgRef.current)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .html("")

    const projection = d3.geoMercator()
      .scale(120)
      .translate([width / 2, height / 1.5])

    const path = d3.geoPath().projection(projection)

    // Draw Map
    d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson")
      .then(data => {
        svg.append("g")
          .selectAll("path")
          .data(data.features)
          .enter()
          .append("path")
          .attr("d", path)
          .attr("fill", "#f5f5f5")
          .attr("stroke", "#000")
          .attr("stroke-width", 0.5)

        // Draw Target (Local System)
        const targetCoords = projection([-74.006, 40.7128]) // NYC as proxy for "Local"
        svg.append("circle")
          .attr("cx", targetCoords[0])
          .attr("cy", targetCoords[1])
          .attr("r", 6)
          .attr("fill", "transparent")
          .attr("stroke", "#000")
          .attr("stroke-width", 2)
          .attr("class", "pulse-target")

        svg.append("text")
          .attr("x", targetCoords[0] + 10)
          .attr("y", targetCoords[1] + 5)
          .text("LOCAL NODE")
          .attr("font-size", "10px")
          .attr("font-weight", "bold")
          .attr("fill", "#000")

        // Draw Attacks
        attacks.forEach(attack => {
          const start = projection(attack.coords)
          const end = targetCoords

          // Line
          svg.append("path")
            .attr("d", `M ${start[0]} ${start[1]} Q ${(start[0] + end[0])/2} ${Math.min(start[1], end[1]) - 50} ${end[0]} ${end[1]}`)
            .attr("fill", "none")
            .attr("stroke", attack.severity === "HIGH" ? "#000" : "#888")
            .attr("stroke-width", 1.5)
            .attr("stroke-dasharray", "1000")
            .attr("stroke-dashoffset", "1000")
            .transition()
            .duration(2000)
            .delay(Math.random() * 1000)
            .attr("stroke-dashoffset", 0)

          // Origin Marker
          svg.append("circle")
            .attr("cx", start[0])
            .attr("cy", start[1])
            .attr("r", 4)
            .attr("fill", "#000")
            .attr("stroke", "#fff")
            .attr("stroke-width", 1)
        })
      })
  }, [attacks])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 relative bg-white border-2 border-black rounded-xl overflow-hidden shadow-xl h-[500px]">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-black text-white px-3 py-1 text-xs font-mono uppercase tracking-widest">
            <Globe className="h-4 w-4" /> Global Attack Map [MONOCHROME]
          </div>
          <svg ref={svgRef} className="w-full h-full" />
        </div>

        <div className="space-y-4">
          <div className="bg-black text-white p-4 rounded-xl border border-black flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" /> Active Threats
            </h3>
            <span className="text-xs bg-white text-black px-2 py-0.5 rounded-full font-bold">4 LIVE</span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[380px] custom-scrollbar">
            {attacks.map(attack => (
              <div key={attack.id} className="p-4 border-2 border-black bg-white group hover:invert transition-all duration-300">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-bold font-mono">{attack.ip}</span>
                  <span className={`text-[10px] px-2 border border-black font-bold uppercase ${attack.severity === 'HIGH' ? 'bg-black text-white' : ''}`}>
                    {attack.severity}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground group-hover:text-white">
                  <MapPin className="h-3 w-3" /> {attack.location}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(3); opacity: 0; }
        }
        .pulse-target {
          transform-origin: center;
          animation: pulse-ring 2s ease-out infinite;
        }
      `}</style>
    </div>
  )
}
