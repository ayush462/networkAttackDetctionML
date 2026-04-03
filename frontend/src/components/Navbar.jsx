"use client"

import { Link, NavLink } from "react-router-dom"
import { ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-700 bg-slate-950/80 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-lg text-slate-100"
        >
          <ShieldCheck className="h-6 w-6 text-cyan-400" />
          NetRiskAI
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <NavLink
            to="/guide"
            className={({ isActive }) =>
              isActive
                ? "text-cyan-400"
                : "text-slate-400 hover:text-slate-200"
            }
          >
            How it works
          </NavLink>

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive
                ? "text-cyan-400"
                : "text-slate-400 hover:text-slate-200"
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/live-graph"
            className={({ isActive }) =>
              isActive
                ? "text-cyan-400"
                : "text-slate-400 hover:text-slate-200"
            }
          >
            Live Attack
          </NavLink>
        </nav>

        {/* CTA */}
        <Button
          asChild
          className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-semibold"
        >
          <Link to="/dashboard">Launch Dashboard</Link>
        </Button>

      </div>
    </header>
  )
}
