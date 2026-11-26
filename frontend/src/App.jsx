import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useAuthStore } from "./store/authStore"
import Sidebar from "./components/layout/Sidebar"
import Login from "./pages/Login"
import Overview from "./pages/Overview"
import GeneratorDetail from "./pages/GeneratorDetail"
import Alerts from "./pages/Alerts"
import Maintenance from "./pages/Maintenance"
import Reports from "./pages/Reports"
import Settings from "./pages/Settings"
import KPIs from "./pages/KPIs"
import PMSchedule from "./pages/PMSchedule"
import WorkOrders from "./pages/WorkOrders"
import UsersPage from "./pages/Users"
// صفحات جديدة
import Generators from "./pages/Generators"
import Monitoring from "./pages/Monitoring"
import Predictions from "./pages/Predictions"
import Failures from "./pages/Failures"
import SpareParts from "./pages/SpareParts"
import Organizations from "./pages/Organizations"
import AuditLogs from "./pages/AuditLogs"
// صفحات نَبَأ المتقدمة
import AIDemo from "./pages/AIDemo"
import ROI from "./pages/ROI"
import Developer from "./pages/Developer"

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, hasRole } = useAuthStore()
  
  // Not logged in at all → login page
  if (!isAuthenticated) return <Navigate to="/login" replace />

  // Token exists but user data lost (old session without stored user) → re-login
  if (!user) return <Navigate to="/login" replace />

  // Role restriction check
  if (allowedRoles && !hasRole(allowedRoles)) {
    return <Navigate to="/" replace />
  }

  return children
}

import Header from "./components/layout/Header"
import { useState } from "react"

function AppLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  return (
    <div className="app-layout">
      <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
      <div 
        className="main-content" 
        style={{ 
          marginRight: isSidebarOpen ? 'var(--sidebar-width, 260px)' : '80px',
          transition: 'margin-right 0.3s ease'
        }}
      >
        <Header />
        <div className="page-body">
          {children}
        </div>
      </div>
    </div>
  )
}

function W({ C, allowedRoles }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <AppLayout>
        <C />
      </AppLayout>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* صفحة تسجيل الدخول */}
        <Route path="/login" element={<Login />} />

        {/* الصفحات المحمية */}
        <Route path="/"              element={<W C={Overview} />} />
        <Route path="/generators"   element={<W C={Generators} />} />
        <Route path="/generator/:id" element={<W C={GeneratorDetail} />} />
        <Route path="/generators/:id" element={<W C={GeneratorDetail} />} />
        <Route path="/monitoring"   element={<W C={Monitoring} />} />
        <Route path="/predictions"  element={<W C={Predictions} />} />
        <Route path="/alerts"       element={<W C={Alerts} />} />
        <Route path="/kpis"         element={<W C={KPIs} />} />
        <Route path="/maintenance"  element={<W C={Maintenance} />} />
        <Route path="/pm-schedule"  element={<W C={PMSchedule} />} />
        <Route path="/work-orders"  element={<W C={WorkOrders} />} />
        <Route path="/failures"     element={<W C={Failures} />} />
        <Route path="/spare-parts"  element={<W C={SpareParts} />} />
        <Route path="/organizations" element={<W C={Organizations} allowedRoles={["admin", "owner", "supervisor"]} />} />
        <Route path="/reports"      element={<W C={Reports} allowedRoles={["admin", "owner", "supervisor"]} />} />
        <Route path="/users"        element={<W C={UsersPage} allowedRoles={["admin"]} />} />
        <Route path="/audit-logs"   element={<W C={AuditLogs} allowedRoles={["admin"]} />} />
        <Route path="/settings"     element={<W C={Settings} />} />
        <Route path="/ai-demo"      element={<W C={AIDemo} />} />
        <Route path="/roi"          element={<W C={ROI} />} />
        <Route path="/developer"    element={<W C={Developer} />} />

        {/* مسار افتراضي */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}