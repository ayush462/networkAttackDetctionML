import { useState, useEffect } from "react"
import { Database, Search, Filter, AlertCircle, Info, ShieldAlert, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

export default function LogsView() {
  const [logs, setLogs] = useState([])

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8000/ws/graph");

    socket.onopen = () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          const user = JSON.parse(atob(token.split(".")[1]));
          socket.send(JSON.stringify({ user_id: user.id }));
        }
      } catch (e) {
        console.error("Auth sync failed", e);
      }
    };

    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      if (payload.logs) {
        setLogs(payload.logs.slice().reverse()); // Reverse for newest first
      }
    };

    return () => socket.close();
  }, []);

  const [searchTerm, setSearchTerm] = useState("")

  const getLevelIcon = (level) => {
    switch (level) {
      case "CRITICAL": return <ShieldAlert className="h-4 w-4 text-red-600" />
      case "ERROR": return <AlertCircle className="h-4 w-4 text-red-500" />
      case "WARN": return <Info className="h-4 w-4 text-amber-500" />
      default: return <Database className="h-4 w-4 text-slate-400" />
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
            <Database className="h-3 w-3" /> Event Stream
          </div>
          <h1 className="text-4xl font-bold tracking-tight">System Intelligence Logs</h1>
          <p className="max-w-xl text-muted-foreground font-medium text-sm leading-relaxed">
            Real-time telemetry and forensic audit trail for all network risk analysis events.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="border-slate-200 font-bold h-10 rounded-lg shadow-sm">
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
          <Button className="bg-black text-white font-bold h-10 rounded-lg shadow-saas hover:bg-slate-800">
            Clear Logs
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
          <Input 
            placeholder="Search logs by IP, Message, or Source..." 
            className="pl-10 border border-slate-200 bg-white rounded-xl h-11 focus:ring-black"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="border border-slate-200 px-4 h-11 rounded-xl shadow-sm">
          <Filter className="mr-2 h-4 w-4" /> Filters
        </Button>
      </div>

      <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-saas">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase tracking-widest text-[#9CA3AF]">
              <th className="p-4 font-black">Timestamp</th>
              <th className="p-4 font-black">Level</th>
              <th className="p-4 font-black">Source</th>
              <th className="p-4 font-black">Message</th>
              <th className="p-4 font-black text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {logs.filter(log => log.message?.toLowerCase().includes(searchTerm.toLowerCase()) || log.source?.toLowerCase().includes(searchTerm.toLowerCase())).map((log, index) => (
              <tr key={index} className="hover:bg-slate-50/50 transition-colors group">
                <td className="p-4 text-xs font-mono text-slate-500">{log.timestamp}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    {getLevelIcon(log.level)}
                    <span className="text-[10px] font-black uppercase text-foreground">{log.level}</span>
                  </div>
                </td>
                <td className="p-4">
                  <Badge variant="outline" className="text-[9px] font-bold border-slate-200 text-[#9CA3AF] bg-white group-hover:border-black group-hover:text-black transition-all">
                    {log.source}
                  </Badge>
                </td>
                <td className="p-4 text-sm font-semibold text-slate-700">{log.message}</td>
                <td className="p-4 text-right">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    log.status === 'ALERT' ? 'bg-red-50 text-red-600' : 
                    log.status === 'SUCCESS' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase py-4 border-t border-slate-100">
        <div>Showing 5 of 128 event entries</div>
        <div className="flex items-center gap-4">
          <button className="hover:text-black hover:underline underline-offset-4">Previous</button>
          <div className="flex items-center gap-2">
            <span className="bg-black text-white px-2 py-0.5 rounded">1</span>
            <span>2</span>
            <span>3</span>
          </div>
          <button className="hover:text-black hover:underline underline-offset-4">Next</button>
        </div>
      </div>
    </div>
  )
}
