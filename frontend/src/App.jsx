import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Toaster, toast } from "sonner"
import { Layout } from "./components/Layout"

// Pages
import Landing from "./pages/LandingPage"
import Dashboard from "./pages/Dashboard"
import UserGuide from "./pages/UserGuide"
import Login from "./pages/Login"
import Signup from "./pages/Signup"
import LogsView from "./pages/LogsView"
import AdminPanel from "./pages/AdminPanel"
import InfrastructureBuilder from "./pages/InfrastructureBuilder"
import IngestionCenter from "./pages/IngestionCenter"
import Topology from "./pages/Topology"

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token")
  if (!token) return <Navigate to="/login" replace />
  return children
}

// Admin Only Route
const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}")
  if (user.role !== "admin") {
    toast.error("UNAUTHORIZED: ACCESS LOGGED")
    return <Navigate to="/dashboard" replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors theme="light" />
      <Routes>
        <Route path="/landing" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="topology" element={<Topology />} />
          <Route path="builder" element={<InfrastructureBuilder />} />
          <Route path="live" element={<Dashboard />} /> {/* Fallback to dashboard for live threats for now */}
          <Route path="ingestion" element={<IngestionCenter />} />
          <Route path="logs" element={<AdminRoute><LogsView /></AdminRoute>} />
          <Route path="guide" element={<UserGuide />} />
          <Route path="admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
