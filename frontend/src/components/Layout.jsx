import { Sidebar } from "./Sidebar"
import { Outlet } from "react-router-dom"

export function Layout() {
  return (
    <div className="flex h-screen w-full bg-background font-sans text-foreground">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="mx-auto max-w-7xl animate-in fade-in duration-500">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
