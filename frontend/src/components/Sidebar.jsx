import { useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import {
  LayoutDashboard,
  Network,
  ShieldAlert,
  FileText,
  Settings,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Cpu,
  PlusSquare,
  Activity,
  User,
  ExternalLink,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./ui/button"
import { toast } from "sonner"

const navItems = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Topology", path: "/topology", icon: Network },
  { name: "Live Attacks", path: "/live", icon: ShieldAlert, group: "monitoring" },
  { name: "Infra Builder", path: "/builder", icon: PlusSquare, group: "configuration" },
  { name: "Ingestion", path: "/ingestion", icon: Cpu, group: "configuration" },
  { name: "System Logs", path: "/logs", icon: FileText, adminOnly: true },
  { name: "Documentation", path: "/guide", icon: BookOpen, external: true },
]

const adminItems = [
  { name: "System Overview", path: "/admin", icon: Settings },
]

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem("user") || "{}")

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    toast.info("SESSION_TERMINATED: EXITING ENCRYPTED CHANNEL")
    navigate("/login")
  }

  return (
    <div
      className={cn(
        "relative flex flex-col border-r border-[#f1f5f9] bg-white transition-all duration-300 ease-in-out h-screen",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* HEADER: LOGO & BRAND */}
      <div className="flex h-16 items-center border-b px-6">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="h-8 w-8 bg-black rounded-lg flex items-center justify-center text-white shrink-0">
             <ShieldAlert className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <span className="text-lg font-bold tracking-tight text-foreground whitespace-nowrap animate-in fade-in slide-in-from-left-2">IRIS RISK</span>
          )}
        </div>
      </div>

      {/* SEARCH/QUICK LINKS - (Placeholder for premium look) */}
      <div className="flex-1 overflow-y-auto py-6 space-y-6">
        {/* MAIN ITEMS */}
        <div className="px-3 space-y-1">
          {navItems.map((item) => {
            if (item.adminOnly && user.role !== 'admin') return null;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-all group",
                    isActive 
                      ? "bg-accent text-accent-foreground" 
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    isCollapsed && "justify-center px-2"
                  )
                }
              >
                <item.icon className={cn("h-4 w-4 shrink-0", !isCollapsed && "mr-3", "transition-colors")} />
                {!isCollapsed && (
                  <span className="flex-1 font-semibold">{item.name}</span>
                )}
                {!isCollapsed && item.external && (
                   <ExternalLink className="h-3 w-3 opacity-20 group-hover:opacity-100 transition-opacity" />
                )}
              </NavLink>
            )
          })}
        </div>

        {/* ADMIN SECTION */}
        {user.role === 'admin' && (
          <div className="px-3">
             <div className={cn("px-3 mb-2", isCollapsed ? "opacity-0" : "opacity-100")}>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#9CA3AF]">ADMIN</span>
             </div>
             <div className="space-y-1">
                {adminItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-all",
                        isActive 
                          ? "bg-accent text-accent-foreground" 
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                        isCollapsed && "justify-center px-2"
                      )
                    }
                  >
                    <item.icon className={cn("h-4 w-4 shrink-0", !isCollapsed && "mr-3")} />
                    {!isCollapsed && <span className="flex-1 font-semibold">{item.name}</span>}
                  </NavLink>
                ))}
             </div>
          </div>
        )}
      </div>

      {/* FOOTER: USER & LOGOUT */}
      <div className="border-t p-3 bg-white">
        <div className={cn("flex flex-col gap-2", isCollapsed && "items-center")}>
          {!isCollapsed && (
             <div className="flex items-center gap-3 px-3 py-2">
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center border-2 border-white shadow-sm shrink-0">
                   <User className="h-4 w-4 text-slate-600" />
                </div>
                <div className="flex-1 min-w-0">
                   <p className="text-xs font-bold text-foreground truncate">{user.username}</p>
                   <p className="text-[10px] font-black text-[#9CA3AF] uppercase truncate">{user.role} // IRIS_NODE</p>
                </div>
             </div>
          )}
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              "w-full justify-start text-xs font-semibold text-muted-foreground hover:bg-red-50 hover:text-red-500 transition-all px-3",
              isCollapsed && "justify-center px-2"
            )}
          >
            <LogOut className={cn("h-4 w-4 shadow-sm", !isCollapsed && "mr-3")} />
            {!isCollapsed && <span>Logout Account</span>}
          </Button>
        </div>
      </div>

      {/* COLLAPSE TRIGGER */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 h-6 w-6 bg-white border border-border rounded-full flex items-center justify-center shadow-md z-50 hover:bg-slate-50 transition-all"
      >
        {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </div>
  )
}
