import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { toast } from "sonner";

const EnterpriseNetworkGraph = ({ nodes, edges, onNodeClick }) => {
  const svgRef = useRef(null);

  useEffect(() => {
    if (!nodes || !edges || nodes.length === 0) return;

    const width = 800;
    const height = 500;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // =====================================================
    // TOOLTIP
    // =====================================================
    d3.select("body").selectAll(".d3-tooltip").remove();
    const tooltip = d3.select("body")
      .append("div")
      .attr("class", "d3-tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "rgba(0, 0, 0, 0.9)")
      .style("color", "#fff")
      .style("border-radius", "0.75rem")
      .style("padding", "1rem")
      .style("font-family", "Inter, sans-serif")
      .style("box-shadow", "0 10px 25px -5px rgba(0, 0, 0, 0.3)")
      .style("z-index", "1000")
      .style("pointer-events", "none")
      .style("transform", "translate(-50%, -100%)")
      .style("margin-top", "-15px")
      .style("min-width", "250px");

    const container = svg
      .append("g")
      .attr("transform", "translate(40,40)");

    // =====================================================
    // SVG FILTERS (For Glow and Bloom)
    // =====================================================
    const defs = svg.append("defs");
    
    // Attack Glow
    const attackGlow = defs.append("filter")
      .attr("id", "attack-glow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");
    attackGlow.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "blur");
    const attackMerge = attackGlow.append("feMerge");
    attackMerge.append("feMergeNode").attr("in", "blur");
    attackMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // Healthy Flow Glow
    const flowGlow = defs.append("filter")
      .attr("id", "flow-glow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");
    flowGlow.append("feGaussianBlur").attr("stdDeviation", "1.5").attr("result", "blur");
    const flowMerge = flowGlow.append("feMerge");
    flowMerge.append("feMergeNode").attr("in", "blur");
    flowMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // =====================================================
    // SIMULATION
    // =====================================================
    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(edges).id(d => d.id).distance(180))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2));

    // =====================================================
    // LINKS (Data Flow Lines)
    // =====================================================
    const link = container.append("g")
      .selectAll("line")
      .data(edges)
      .join("line")
      .attr("stroke", d => d.on_attack_path ? "#ef4444" : "#e2e8f0")
      .attr("stroke-opacity", d => d.on_attack_path ? 1 : 0.4)
      .attr("stroke-width", d => d.on_attack_path ? 4 : 2)
      .attr("class", d => d.on_attack_path ? "animate-marching-ants" : "")
      .style("filter", d => d.on_attack_path ? "url(#attack-glow)" : "none");

    // Data Flow Particles (Healthy Mode)
    const particleGroup = container.append("g").attr("class", "particles");
    
    const spawnParticles = () => {
      edges.forEach((d, i) => {
        if (!d.source.x || !d.target.x) return;
        
        const isAttack = d.on_attack_path;
        
        particleGroup.append("circle")
          .attr("r", isAttack ? 3 : 1.5)
          .attr("fill", isAttack ? "#ef4444" : "#3b82f6")
          .style("filter", isAttack ? "none" : "url(#flow-glow)")
          .attr("cx", d.source.x)
          .attr("cy", d.source.y)
          .transition()
          .duration(isAttack ? 800 : 2000)
          .ease(d3.easeLinear)
          .attr("cx", d.target.x)
          .attr("cy", d.target.y)
          .remove();
      });
    };

    const particleInterval = setInterval(spawnParticles, 800);

    // =====================================================
    // NODES
    // =====================================================
    const node = container.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended))
      .on("mouseover", (event, d) => {
        const threatLevel = d.vulnerability || 3;
        // Basic logic for styling score
        let scoreColor = '#4ade80'; // green
        if (threatLevel >= 7) scoreColor = '#f87171'; // red
        else if (threatLevel >= 4) scoreColor = '#fbbf24'; // amber
        
        let htmlStr = `
          <div style="font-family: 'Inter', sans-serif;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px;">
               <div>
                  <div style="font-size: 10px; font-weight: 900; color: #94a3b8; letter-spacing: 0.1em; margin-bottom: 2px;">ASSET IDENTITY</div>
                  <div style="font-weight: 900; font-size: 16px; text-transform: uppercase;">${d.id}</div>
               </div>
               <span style="font-size: 10px; font-weight: 900; background: ${d.isolated ? '#ef4444' : d.on_attack_path ? '#f59e0b' : '#10b981'}; color: white; padding: 4px 8px; border-radius: 6px; letter-spacing: 0.1em; box-shadow: 0 4px 12px ${d.isolated ? 'rgba(239, 68, 68, 0.3)' : d.on_attack_path ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)'}">
                  ${d.isolated ? 'ISOLATED' : d.on_attack_path ? 'ACTIVE_THREAT' : 'SECURE'}
               </span>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
               <div style="background: rgba(255,255,255,0.03); padding: 10px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05);">
                  <div style="font-size: 9px; color: #64748b; font-weight: 900; letter-spacing: 0.1em; margin-bottom: 6px;">BUSINESS CRITICALITY</div>
                  <div style="display: flex; align-items: baseline; gap: 4px;">
                     <div style="font-size: 18px; font-weight: 900; color: white;">${d.asset || 5}</div>
                     <div style="font-size: 10px; color: #475569; font-weight: bold;">/ 10</div>
                  </div>
               </div>
               <div style="background: rgba(255,255,255,0.03); padding: 10px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05);">
                  <div style="font-size: 9px; color: #64748b; font-weight: 900; letter-spacing: 0.1em; margin-bottom: 6px;">THREAT PROXIMITY</div>
                  <div style="display: flex; align-items: baseline; gap: 4px;">
                     <div style="font-size: 18px; font-weight: 900; color: ${scoreColor};">${threatLevel}</div>
                     <div style="font-size: 10px; color: #475569; font-weight: bold;">/ 10</div>
                  </div>
               </div>
            </div>
            
            <div style="font-size: 12px; margin-bottom: 12px; background: rgba(0,0,0,0.2); padding: 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.05);">
               <div style="color: #64748b; font-weight: 900; font-size: 9px; letter-spacing: 0.1em; margin-bottom: 8px;">NETWORK INTERFACES</div>
               <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #cbd5e1; line-height: 1.6;">
                  ${d.ips && d.ips.length ? d.ips.map(ip => `• ${ip}`).join('<br/>') : '<span style="color: #475569;">No registered IPs</span>'}
               </div>
            </div>
        `;

        if (d.attacker_ips && d.attacker_ips.length > 0) {
            htmlStr += `
            <div style="font-size: 11px; margin-top: 4px; background: rgba(239, 68, 68, 0.1); padding: 12px; border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.2); border-left: 4px solid #ef4444;">
               <div style="color: #f87171; font-weight: 900; font-size: 9px; letter-spacing: 0.1em; margin-bottom: 8px;">MALICIOUS_ACTOR_TRACE</div>
               <div style="font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 900; color: #fca5a5;">
                  ${d.attacker_ips.map(ip => `[!] SRC: ${ip}`).join('<br/>')}
               </div>
            </div>
            `;
        }
        
        htmlStr += `</div>`;

        // Highlight ring effect
        d3.select(event.currentTarget).select("circle")
           .transition().duration(200)
           .attr("stroke", "#3b82f6")
           .attr("stroke-width", 4)
           .style("filter", "url(#attack-glow)");
        
        tooltip.html(htmlStr)
          .style("visibility", "visible")
          .style("left", (event.pageX) + "px")
          .style("top", (event.pageY) + "px");
      })
      .on("mousemove", (event) => {
        tooltip
          .style("left", (event.pageX) + "px")
          .style("top", (event.pageY) + "px");
      })
      .on("mouseout", (event, d) => {
        d3.select(event.currentTarget).select("circle")
           .transition().duration(300)
           .attr("stroke", d.isolated ? "#000" : d.on_attack_path ? "#b91c1c" : "#000")
           .attr("stroke-width", 2.5)
           .style("filter", d.on_attack_path ? "url(#attack-glow)" : "none");
           
        tooltip.style("visibility", "hidden");
      })
      .on("click", (event, d) => {
        if (onNodeClick) onNodeClick(d);
      });

    // Ripple Effect (Pulse when on attack path)
    node.filter(d => d.on_attack_path)
      .insert("circle", ":first-child")
      .attr("r", 22)
      .attr("fill", "rgba(239, 68, 68, 0.4)")
      .attr("class", "animate-ripple-red");

    // Threat Ring (Rotating dashboard style)
    node.filter(d => d.on_attack_path)
      .append("circle")
      .attr("r", 32)
      .attr("fill", "none")
      .attr("stroke", "#ef4444")
      .attr("stroke-opacity", 0.4)
      .attr("stroke-width", 1.5)
      .attr("stroke-dasharray", "8,4")
      .append("animateTransform")
      .attr("attributeName", "transform")
      .attr("type", "rotate")
      .attr("from", "0 0 0")
      .attr("to", "360 0 0")
      .attr("dur", "12s")
      .attr("repeatCount", "indefinite");

    // Main Node Body
    node.append("circle")
      .attr("r", 22)
      .attr("fill", d => d.isolated ? "#000" : d.on_attack_path ? "#ef4444" : "#fff")
      .attr("stroke", d => d.isolated ? "#ef4444" : d.on_attack_path ? "#b91c1c" : "#000")
      .attr("stroke-width", d => d.isolated ? 4 : 2.5)
      .style("cursor", "pointer")
      .style("filter", d => d.on_attack_path ? "url(#attack-glow)" : "none")
      .attr("stroke-dasharray", d => d.isolated ? "4,2" : "none");

    // Attacker IP Floating Badge (Telemetry Vector)
    const attackerBadge = node.filter(d => d.attacker_ips && d.attacker_ips.length > 0)
      .append("g")
      .attr("transform", "translate(0, -42)");

    attackerBadge.append("rect")
      .attr("x", -40)
      .attr("y", -10)
      .attr("width", 80)
      .attr("height", 20)
      .attr("rx", 10)
      .attr("fill", "#000")
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 2);

    attackerBadge.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.3em")
      .attr("fill", "#fff")
      .attr("font-size", "9px")
      .attr("font-weight", "900")
      .attr("class", "tracking-wider")
      .text(d => d.attacker_ips[0]);

    // ID Badge
    node.append("text")
      .attr("text-anchor", "middle")
      .attr("dy", ".3em")
      .attr("font-size", "9px")
      .attr("font-weight", "900")
      .attr("fill", d => (d.isolated || d.on_attack_path) ? "#fff" : "#000")
      .text(d => d.id.substring(0, 3).toUpperCase());

    // Label
    node.append("text")
      .attr("dx", 28)
      .attr("dy", ".35em")
      .text(d => d.id)
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .attr("fill", "#1e293b");

    // Asset Info (Sublabel)
    node.append("text")
      .attr("dx", 28)
      .attr("dy", "1.5em")
      .text(d => `VULN: ${d.vulnerability || 3}`)
      .attr("font-size", "8px")
      .attr("font-weight", "black")
      .attr("fill", "#94a3b8")
      .attr("class", "uppercase tracking-tighter");

    simulation.on("tick", () => {
      link
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);

      node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
        simulation.stop();
        clearInterval(particleInterval);
        tooltip.remove();
    };
  }, [nodes, edges]);

  return (
    <div className="bg-white rounded-[2rem] border border-slate-100 shadow-saas-lg overflow-hidden relative">
      <div className="absolute top-8 left-8 flex items-center gap-6 z-10">
         <div className="flex items-center gap-3 bg-white/80 backdrop-blur px-4 py-2 rounded-2xl border border-slate-50 shadow-sm">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Nominal Flow</span>
         </div>
         {nodes.some(n => n.on_attack_path) && (
            <div className="flex items-center gap-3 bg-red-50 px-4 py-2 rounded-2xl border border-red-100 shadow-sm animate-in zoom-in duration-300">
                <div className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                <span className="text-[10px] font-black uppercase text-red-600 tracking-widest">Threat Vector Active</span>
            </div>
         )}
      </div>
      <svg ref={svgRef} width="100%" height="500" viewBox="0 0 800 500" />
    </div>
  );
};

export default EnterpriseNetworkGraph;
