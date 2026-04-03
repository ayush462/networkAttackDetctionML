import { Link } from "react-router-dom"
import { Shield, Activity, Lock, Cpu, Network, Database, ArrowRight, Zap, Target, Globe, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-slate-100 antialiased">
      
      {/* NAVIGATION (Matches Image 1) */}
      <nav className="flex items-center justify-between px-8 py-6 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
           <div className="h-8 w-8 bg-black rounded-lg flex items-center justify-center text-white shrink-0">
             <Shield className="h-5 w-5 fill-white" />
           </div>
           <span className="text-xl font-bold tracking-tight uppercase">Iris Risk Intel</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted-foreground tracking-tight">
           <a href="#features" className="hover:text-black transition-colors">Features</a>
           <a href="#security" className="hover:text-black transition-colors">Security</a>
           <a href="#enterprise" className="hover:text-black transition-colors">Enterprise</a>
        </div>
        <div className="flex items-center gap-6">
           <Link to="/login" className="text-sm font-semibold text-muted-foreground hover:text-black transition-colors flex items-center gap-1 group">
             <LogOut className="h-4 w-4 rotate-180" /> Login
           </Link>
           <Link to="/signup">
             <Button className="bg-black text-white px-5 h-10 font-bold rounded-lg hover:bg-slate-800 transition-all flex gap-2">
               Access Platform <ChevronRight className="h-3 w-3" />
             </Button>
           </Link>
        </div>
      </nav>

      {/* HERO SECTION (Matches Image 1) */}
      <section className="px-8 pt-24 pb-32 flex flex-col items-center text-center max-w-5xl mx-auto space-y-12">
         <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 py-1.5 rounded-full text-[11px] font-bold text-muted-foreground uppercase tracking-widest animate-in fade-in slide-in-from-top-4 duration-1000">
           <Zap className="h-3 w-3 text-amber-400 fill-amber-400" /> Production-grade Risk Infrastructure
         </div>
         
         <div className="space-y-6">
            <h1 className="text-7xl md:text-8xl lg:text-9xl font-bold leading-[0.9] tracking-tighter text-foreground whitespace-pre-line animate-in fade-in slide-in-from-bottom-8 duration-1000">
               Risk Analysis{"\n"}that just works.
            </h1>
            <p className="max-w-2xl text-xl font-medium text-slate-500 leading-relaxed mx-auto animate-in fade-in duration-1000 delay-300">
               Premium infrastructure for enterprise network risk modeling. Automated attack discovery 
               driven by high-performance ML engines and real-time forensic telemetry.
            </p>
         </div>

         <div className="flex flex-col sm:flex-row items-center gap-4 animate-in fade-in zoom-in duration-1000 delay-500">
            <Link to="/signup">
              <Button className="bg-black text-white px-10 h-16 text-lg font-bold rounded-xl hover:bg-slate-800 transition-all group">
                Dashboard Access <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button variant="outline" className="border border-slate-200 px-10 h-16 text-lg font-bold rounded-xl hover:bg-slate-50 transition-all">
              See how it works
            </Button>
         </div>

         {/* Badges (Bottom of Hero) */}
         <div className="flex flex-wrap items-center justify-center gap-8 pt-10 font-bold text-[11px] uppercase tracking-widest text-[#BDBDBD] animate-in fade-in duration-1000 delay-700">
             <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" /> NO UPFRONT COSTS
             </div>
             <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" /> 24/7 MONITORING
             </div>
             <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" /> SETUP IN 5 MIN
             </div>
         </div>
      </section>

      {/* FEATURE PREVIEW / IMAGES AREA */}
      <section className="px-8 pb-32">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <div className="p-1 w-full bg-slate-100 rounded-[2rem] shadow-image">
               <div className="bg-black aspect-video rounded-[1.8rem] flex items-center justify-center text-white overflow-hidden relative">
                  <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                  <Cpu className="h-10 w-10 opacity-20" />
                  <p className="font-mono text-[10px] opacity-40 absolute bottom-4 left-6">ENCRYPTED_FLOW.PY</p>
               </div>
            </div>
            <div className="p-1 w-full bg-slate-100 rounded-[2rem] shadow-image">
               <div className="bg-white aspect-video rounded-[1.8rem] border border-slate-200 flex items-center justify-center overflow-hidden relative">
                  <Network className="h-10 w-10 opacity-10" />
                  <p className="font-mono text-[10px] opacity-40 absolute bottom-4 left-6 text-black">TOPOLOGY_VIS.JS</p>
               </div>
            </div>
         </div>
      </section>

      {/* MAIN CONTENT AREA */}
      <section id="features" className="px-8 py-32 border-t border-slate-100">
         <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-20">
            {[
              { title: "Dynamic Topologies", desc: "Build & simulate custom network schemas with interactive node isolation controls.", icon: Network },
              { title: "Forensic Ingestion", desc: "Replay forensic traffic logs to see live attack behavior on your custom infrastructure.", icon: Database },
              { title: "ML Persistence", desc: "Automated identity tracking and compromise modeling across the whole stack.", icon: Globe },
            ].map((f, i) => (
              <div key={i} className="space-y-6 group">
                <h3 className="text-2xl font-bold tracking-tight group-hover:text-slate-600 transition-colors uppercase">{f.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
         </div>
      </section>

      {/* CTA FOOTER (Matches Reference) */}
      <footer className="px-8 py-32 bg-slate-50 flex flex-col items-center text-center space-y-8 border-t border-slate-200">
         <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">Secure the network today.</h2>
         <Link to="/signup">
            <Button className="bg-black text-white px-12 h-16 text-lg font-bold rounded-xl hover:bg-slate-800 transition-all shadow-lg">Start Free Analysis</Button>
         </Link>
         <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Deployed worldwide by security experts</div>
      </footer>
    </div>
  )
}

function LogOut({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

function CheckCircle({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}
