import { useState, useEffect } from "react"
import { 
  Users, 
  ShieldCheck, 
  Activity, 
  Settings, 
  Database, 
  Server, 
  Lock, 
  Unlock, 
  Trash2, 
  Edit2,
  Cpu,
  HardDrive,
  Globe,
  Bell,
  Search
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function AdminPanel() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    cpu: "0%",
    mem: "0GB / 0GB",
    uptime: "0h 0m",
    dbSize: "...",
    users: 0,
    topos: 0
  })

  const [users, setUsers] = useState([])
  const [sysLogs, setSysLogs] = useState([])

  useEffect(() => {
    const fetchAdminData = async () => {
      const token = localStorage.getItem("token")
      try {
        const [statsRes, usersRes, logsRes] = await Promise.all([
          fetch("http://localhost:5000/api/admin/detailed-stats", {
            headers: { "Authorization": `Bearer ${token}` }
          }),
          fetch("http://localhost:5000/api/admin/users", {
            headers: { "Authorization": `Bearer ${token}` }
          }),
          fetch("http://localhost:5000/api/admin/logs", {
            headers: { "Authorization": `Bearer ${token}` }
          })
        ])
        
        if (statsRes.ok) setStats(await statsRes.json())
        if (usersRes.ok) setUsers(await usersRes.json())
        if (logsRes.ok) setSysLogs(await logsRes.json())
      } catch (err) {
        toast.error("SYSTEM_TELEMETRY_OFFLINE")
      } finally {
        setLoading(false)
      }
    }

    fetchAdminData()
    const interval = setInterval(fetchAdminData, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
      {/* HEADER SECTION (Remains same) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">
            <Settings className="h-3 w-3" /> Root Instance Console
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">System Administration</h1>
          <p className="text-muted-foreground font-medium text-sm">
            Operational oversight, user sequestration, and global cluster performance metrics.
          </p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" className="h-10 px-4 font-bold rounded-xl border-slate-200">
               <Bell className="h-4 w-4 mr-2" /> Notifications
            </Button>
            <Button className="h-10 px-6 font-bold rounded-xl bg-black text-white hover:bg-slate-800 shadow-saas transition-all">
               System Reboot
            </Button>
        </div>
      </div>

      {/* TOP STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Core Load", value: stats.cpu, icon: Cpu, sub: "Dynamic Sync" },
          { label: "Memory Sync", value: stats.mem, icon: HardDrive, sub: "Hardware Map" },
          { label: "Storage Delta", value: stats.dbSize, icon: Database, sub: "Forensic Persistence" },
          { label: "Session Uptime", value: stats.uptime, icon: Globe, sub: "Active Instance" },
        ].map((s, i) => (
          <Card key={i} className="border-none shadow-saas bg-white p-6 hover:shadow-saas-lg transition-all group">
             <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-slate-50 rounded-lg text-black group-hover:bg-black group-hover:text-white transition-all">
                   <s.icon className="h-4 w-4" />
                </div>
                <Badge variant="outline" className="text-[9px] font-black border-slate-100">LIVE_HANDSHAKE</Badge>
             </div>
             <div className="text-2xl font-black text-slate-900">{s.value}</div>
             <div className="text-[10px] font-black uppercase text-[#9CA3AF] tracking-tighter mt-1">{s.label} // {s.sub}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* User Identity Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase tracking-widest text-[#9CA3AF] flex items-center gap-2">
              <Users className="h-4 w-4" /> Identity Registry
            </h2>
            <div className="flex items-center gap-2">
               <div className="relative w-48">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-300" />
                  <input placeholder="Search ID..." className="w-full bg-slate-50 border border-slate-100 rounded-lg pl-9 h-9 text-xs font-medium outline-none focus:border-black transition-all" />
               </div>
               <Button size="sm" className="bg-black text-white px-4 font-bold rounded-lg h-9">PROVISION</Button>
            </div>
          </div>

          <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white shadow-saas">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-[10px] uppercase font-black tracking-widest text-[#9CA3AF] border-b border-slate-100">
                <tr>
                  <th className="p-4">User Details</th>
                  <th className="p-4">Authorization</th>
                  <th className="p-4">Pulse Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.length === 0 ? (
                  <tr><td colSpan="4" className="text-center p-8 text-xs font-bold text-slate-400">NO_IDENTITIES_SYNCED</td></tr>
                ) : users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                         <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center font-black text-[10px] border border-slate-200">
                            {user.username.substring(0,2).toUpperCase()}
                         </div>
                         <div>
                            <div className="font-bold text-sm tracking-tight text-slate-900">{user.username}</div>
                            <div className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-tighter">IP: {user.ip} // PORT_SYNC: TRUE</div>
                         </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant="outline" className="border-slate-200 text-[9px] font-black uppercase tracking-widest text-[#9CA3AF] bg-white group-hover:border-black group-hover:text-black transition-all">
                        {user.role}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className={cn("h-1.5 w-1.5 rounded-full", user.status === 'active' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500')} />
                        <span className={cn("text-[10px] font-black uppercase tracking-widest", user.status === 'active' ? 'text-emerald-600' : 'text-red-600')}>
                          {user.status}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-right space-x-1">
                       <button className="p-2 text-slate-300 hover:text-black transition-colors"><Edit2 className="h-3.5 w-3.5" /></button>
                       <button className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Real-Time Forensic Logs Section */}
        <div className="space-y-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-[#9CA3AF] flex items-center gap-2">
            <Activity className="h-4 w-4" /> Live System Audit
          </h2>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {sysLogs.length === 0 ? (
              <div className="p-8 text-center text-[10px] font-black uppercase tracking-widest text-slate-300 border border-dashed rounded-xl">NO_EVENTS_LOGGED</div>
            ) : sysLogs.map((log, idx) => (
              <div key={idx} className="p-4 bg-white border border-slate-100 rounded-xl flex items-start justify-between group hover:border-black transition-all shadow-sm">
                <div className="flex items-start gap-4">
                  <div className={cn(
                    "p-2 rounded-lg text-white transition-all",
                    log.level === 'CRITICAL' ? 'bg-red-500' : log.level === 'WARN' ? 'bg-amber-500' : 'bg-slate-900'
                  )}>
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[9px] font-black uppercase text-[#9CA3AF] tracking-widest mb-0.5">{log.timestamp} // {log.source}</div>
                    <div className="text-[11px] font-bold text-slate-800 leading-tight">{log.message}</div>
                  </div>
                </div>
                <Badge variant="outline" className="text-[8px] font-black border-slate-100 uppercase">{log.level}</Badge>
              </div>
            ))}
          </div>

          <Card className="border-none bg-black text-white rounded-[2rem] p-8 shadow-saas-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16 pointer-events-none" />
             <div className="space-y-6 relative z-10">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-slate-400" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">IRIS Operational Matrix</span>
                </div>
                
                <div className="space-y-4">
                   <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
                      <span className="text-[10px] font-black uppercase text-slate-300">Auth Guard</span>
                      <span className="text-[10px] font-black text-emerald-400">ENFORCED</span>
                   </div>
                   <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/10">
                      <span className="text-[10px] font-black uppercase text-slate-300">Forensic Buffer</span>
                      <span className="text-[10px] font-black text-white">SYNCED</span>
                   </div>
                   <Button className="w-full bg-white text-black font-black h-12 rounded-xl hover:bg-slate-200 transition-all text-[11px] uppercase tracking-widest shadow-lg">
                     <Settings className="mr-2 h-4 w-4" /> System Control
                   </Button>
                </div>
             </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
