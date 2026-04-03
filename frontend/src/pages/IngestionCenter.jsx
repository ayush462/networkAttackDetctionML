import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Upload, FileText, Activity, CheckCircle, AlertCircle, Terminal, HardDrive, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function IngestionCenter() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleUpload = async () => {
    if (!file) return toast.error("NO_INGESTION_STREAM_SELECTED")

    setUploading(true)
    setProgress(30)
    
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await fetch("http://localhost:5000/api/upload-logs", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: formData
      })

      setProgress(100)
      if (res.ok) {
        toast.success("TELEMETRY INGESTED: SYSTEM UPDATE IN PROGRESS")
        setFile(null)
        setTimeout(() => navigate("/live"), 1500)
      } else {
        toast.error("INGESTION_REJECTED")
      }
    } catch (err) {
      toast.error("UPSTREAM_CONNECTION_FAILED")
    } finally {
      setTimeout(() => {
        setUploading(false)
        setProgress(0)
      }, 1000)
    }
  }

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
            <Upload className="h-3 w-3" /> Data Pipeline
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Ingestion Center</h1>
          <p className="max-w-xl text-muted-foreground font-medium text-sm leading-relaxed">
            Upload forensic PCAP/CSV telemetry to enrich the live risk visualization and automated modeling.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Upload Zone */}
        <div className="lg:col-span-2 space-y-6">
          <div 
             className="relative border border-slate-200 border-dashed rounded-3xl p-20 flex flex-col items-center justify-center bg-white hover:bg-slate-50/50 transition-all group cursor-pointer shadow-saas"
             onDragOver={(e) => e.preventDefault()}
             onDrop={(e) => {
                e.preventDefault()
                setFile(e.dataTransfer.files[0])
                toast.info(`STAGING: ${e.dataTransfer.files[0].name}`)
             }}
          >
             <input 
                type="file" 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                onChange={(e) => setFile(e.target.files[0])}
             />
             <div className="bg-slate-50 text-black border border-slate-100 p-6 rounded-2xl group-hover:bg-black group-hover:text-white transition-all mb-6">
                <Upload className="h-10 w-10 shrink-0" />
             </div>
             <p className="text-xl font-bold tracking-tight">Drop PCAP/CSV Stream Here</p>
             <p className="text-xs font-semibold text-[#9CA3AF] mt-2">Maximum cluster size: 50MB</p>
             
             {file && (
               <div className="mt-8 p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center gap-4 animate-in zoom-in group/file">
                  <FileText className="h-5 w-5 text-slate-400" />
                  <span className="font-bold text-xs">{file.name}</span>
                  <button onClick={(e) => {e.stopPropagation(); setFile(null)}} className="text-slate-300 hover:text-red-500 transition-colors">X</button>
               </div>
             )}
          </div>

          {uploading && (
            <div className="space-y-4">
              <div className="flex justify-between text-[11px] font-black uppercase tracking-widest text-[#9CA3AF]">
                <div className="flex items-center gap-2">
                   <div className="h-3 w-3 border-2 border-black border-t-transparent animate-spin rounded-full" />
                   Injecting Telemetry...
                </div>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2.5 border-none bg-slate-100" />
            </div>
          )}

          <Button 
             disabled={!file || uploading} 
             onClick={handleUpload}
             className="w-full bg-black text-white h-14 font-bold text-lg hover:bg-slate-800 transition-all rounded-2xl shadow-saas"
          >
            Execute Ingestion
          </Button>
        </div>

        {/* Status & Intel */}
        <div className="space-y-6">
           <h2 className="text-sm font-black uppercase tracking-widest text-[#9CA3AF] flex items-center gap-2">
              <Activity className="h-4 w-4" /> Stream Intelligence
           </h2>
           
           <div className="space-y-4">
              {[
                { label: "ML Processing", status: "READY", icon: CheckCircle, color: "text-green-500" },
                { label: "Sniffer Link", status: "STABLE", icon: Terminal, color: "text-blue-500" },
                { label: "Storage Buffer", status: "82% FREE", icon: HardDrive, color: "text-black" },
                { label: "Global Policy", status: "PASSING", icon: ShieldCheck, color: "text-green-500" },
              ].map((item, i) => (
                <div key={i} className="p-4 border border-slate-100 flex items-center justify-between bg-white rounded-xl shadow-sm hover:shadow-saas transition-shadow">
                   <div className="flex items-center gap-3">
                      <item.icon className={cn("h-4 w-4", item.color)} />
                      <span className="text-[10px] font-black uppercase text-[#9CA3AF] tracking-widest">{item.label}</span>
                   </div>
                   <span className="text-[10px] font-bold text-foreground bg-slate-50 px-2 py-0.5 rounded uppercase">{item.status}</span>
                </div>
              ))}
           </div>

           <div className="p-6 bg-black text-white rounded-3xl space-y-4 shadow-saas-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16 pointer-events-none" />
              <div className="flex items-center gap-2 relative z-10">
                 <AlertCircle className="h-4 w-4 text-amber-400" />
                 <span className="text-xs font-black uppercase tracking-widest text-slate-400">Security Protocol</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400 relative z-10 font-medium">
                All uploaded telemetry is strictly isolation parsed. No data leaves the local IRIS instance. 
                Sensitive IPs are automatically masked during analysis to ensure enterprise-grade anonymity.
              </p>
           </div>
        </div>
      </div>
    </div>
  )
}

function Shield({ className }) {
  return (
    <svg 
      className={className}
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  )
}
