"use client"

import { 
  BookOpen, 
  ShieldCheck, 
  Network, 
  Activity, 
  FileText, 
  Settings, 
  HelpCircle, 
  Terminal,
  ChevronRight,
  ShieldAlert,
  ArrowRight,
  Code
} from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default function UserGuide() {
  const steps = [
    {
      title: "01. Architect Topology",
      desc: "Navigate to the 'Infrastructure Builder'. Define your enterprise perimeter by dragging nodes (FW, DB, SVR) and establishing critical 'Trust Boundaries'.",
      icon: Network,
      tag: "STEP_01"
    },
    {
      title: "02. Core Synchronization",
      desc: "Crucial: Click 'Sync Infrastructure' to commit your architectural design to the forensic engine. This initializes the live risk model for your project.",
      icon: ShieldCheck,
      tag: "STEP_02"
    },
    {
      title: "03. Telemetry Ingestion",
      desc: "Go to the 'Ingestion Center'. Select your forensic PCAP or CSV telemetry stream and click 'Replay'. The ML engine will begin parsing headers instantly.",
      icon: Activity,
      tag: "STEP_03"
    },
    {
      title: "04. Live SOC Monitoring",
      desc: "Monitor the 'SOC Dashboard'. Look for red-highlighted 'Lateral Movement' paths and use the sequestration tool to isolate compromised assets.",
      icon: Terminal,
      tag: "STEP_04"
    }
  ]

  return (
    <div className="space-y-16 animate-in fade-in duration-700 max-w-6xl mx-auto pb-20">
      {/* HERO SECTION */}
      <div className="relative pt-10 pb-16 border-b border-slate-100">
        <div className="absolute top-0 left-0 -translate-x-12 translate-y-4 opacity-10 pointer-events-none">
           <ShieldAlert className="h-64 w-64 text-black" />
        </div>
        
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 bg-black text-white px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
             <BookOpen className="h-3 w-3" /> System Documentation // v2.4.0
          </div>
          <h1 className="text-6xl font-black tracking-tighter uppercase leading-[0.9]">
            Enterprise <br />Risk Intelligence
          </h1>
          <p className="max-w-2xl text-xl font-medium text-slate-500 leading-relaxed">
            Master the IRIS ecosystem. Deploy high-performance security simulations, 
            analyze lateral movement, and automate enterprise-grade threat response.
          </p>
          <div className="flex gap-4">
             <Button className="bg-black text-white px-8 h-12 font-bold rounded-xl shadow-saas">GET STARTED</Button>
             <Button variant="outline" className="px-8 h-12 font-bold rounded-xl border-slate-200">API DOCS</Button>
          </div>
        </div>
      </div>

      {/* OPERATIONAL FLOW */}
      <div className="space-y-8">
        <div className="flex items-center gap-4">
           <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">01 // Operational Lifecycle</h2>
           <div className="h-px flex-1 bg-slate-100" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((step, i) => (
            <div key={i} className="group p-8 border border-slate-100 rounded-[2rem] bg-white shadow-saas hover:shadow-saas-lg transition-all hover:-translate-y-1">
              <div className="mb-6 flex items-center justify-between">
                <div className="p-4 bg-slate-50 text-black border border-slate-100 rounded-2xl group-hover:bg-black group-hover:text-white transition-all">
                  <step.icon className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-black text-slate-300 tracking-widest">{step.tag}</span>
              </div>
              <h3 className="text-lg font-black uppercase mb-3 tracking-tight">{step.title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CORE ANALYTICS DOCS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-6">
        <div className="lg:col-span-7 space-y-10">
          <section className="space-y-6">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">02 // Core Analytics</h2>
            <Accordion type="single" collapsible className="w-full space-y-2">
              <AccordionItem value="item-1" className="border border-slate-100 rounded-2xl px-6 bg-white shadow-sm overflow-hidden">
                <AccordionTrigger className="hover:no-underline font-bold py-6 text-base tracking-tight">Understanding 'Aggregate Risk' Calculation</AccordionTrigger>
                <AccordionContent className="text-slate-500 pb-6 leading-relaxed font-medium">
                  The IRIS Risk Score is not a simple average. It uses a **Graph Weighting Algorithm** that prioritizes nodes with high asset values (e.g., Databases) and high vulnerability exposures. A score of 70+ indicates that at least one 'Critical Asset' is within 2 hops of an external compromise origin.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="border border-slate-100 rounded-2xl px-6 bg-white shadow-sm overflow-hidden">
                <AccordionTrigger className="hover:no-underline font-bold py-6 text-base tracking-tight">Forensic Telemetry Formats (PCAP/CSV)</AccordionTrigger>
                <AccordionContent className="text-slate-500 pb-6 leading-relaxed font-medium">
                  IRIS supports standard Libpcap formats and proprietary CSV telemetry. For CSV ingestion, ensure columns include `src_ip`, `dst_ip`, `protocol`, and `payload_size`. Our ML engine ignores actual payload content—focusing strictly on metadata pulse patterns to ensure privacy.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border border-slate-100 rounded-2xl px-6 bg-white shadow-sm overflow-hidden">
                <AccordionTrigger className="hover:no-underline font-bold py-6 text-base tracking-tight">Node Sequestration Protocol</AccordionTrigger>
                <AccordionContent className="text-slate-500 pb-6 leading-relaxed font-medium">
                  When a node is isolated, its logical edges are severed in the simulation. The Python backend recalculates the attack path through the remaining architecture. This allows security architects to test the 'Blast Radius' of a specific firewall failure.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>

          <section className="bg-black text-white p-10 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-8 shadow-saas-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
            <div className="space-y-4 relative z-10">
              <h3 className="text-2xl font-black uppercase tracking-tight">Need IRIS Support?</h3>
              <p className="text-sm text-slate-400 max-w-sm font-medium">Our SOC response team provides 24/7 technical oversight for enterprise cluster deployments.</p>
            </div>
            <Button size="lg" className="bg-white text-black font-black px-10 h-14 rounded-2xl hover:bg-slate-200 transition-all relative z-10 uppercase tracking-widest text-xs">
               Open Ticket
            </Button>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-8">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">03 // System Specifications</h2>
            <Card className="border-none shadow-saas bg-white rounded-[2rem] overflow-hidden">
               <div className="p-8 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <Settings className="h-5 w-5 text-black" />
                     <span className="font-black uppercase text-xs tracking-widest">Instance Meta</span>
                  </div>
                  <Badge className="bg-black text-white text-[10px] font-black uppercase tracking-widest">CORE_STABLE</Badge>
               </div>
               <CardContent className="p-8">
                  <ul className="space-y-6">
                    {[
                      { l: "Engine Core", v: "LogisticPipe v2.4", i: Activity },
                      { l: "Visualization", v: "D3-Force SVG", i: Network },
                      { l: "Logic Flow", v: "Python 3.10+", i: Code },
                      { l: "Persistence", v: "SQLite3 / JWT", i: ShieldCheck }
                    ].map((item, idx) => (
                      <li key={idx} className="flex items-center justify-between group">
                         <div className="flex items-center gap-3">
                            <item.i className="h-4 w-4 text-slate-300 group-hover:text-black transition-colors" />
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{item.l}</span>
                         </div>
                         <span className="text-xs font-bold text-black">{item.v}</span>
                      </li>
                    ))}
                  </ul>
               </CardContent>
            </Card>

            <div className="p-8 bg-white border border-slate-100 rounded-[2rem] shadow-saas space-y-4">
               <div className="flex items-center gap-3 text-black">
                  <ShieldAlert className="h-5 w-5" />
                  <span className="text-xs font-black uppercase tracking-widest">Architectural Tip</span>
               </div>
               <p className="text-sm text-slate-500 font-medium leading-relaxed italic">
                 For high-intensity stress testing, deploy the 'Mesh' topology. It forces the ML engine to evaluate multiple redundancy paths, providing a true 'Worst Case' risk assessment.
               </p>
               <Button variant="ghost" className="p-0 h-auto text-black font-black text-[10px] uppercase tracking-widest hover:bg-transparent hover:translate-x-1 transition-all">
                 Read Full Whitepaper <ArrowRight className="ml-2 h-3 w-3" />
               </Button>
            </div>
        </div>
      </div>
    </div>
  )
}
