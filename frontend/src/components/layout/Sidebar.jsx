import { useEffect, useState } from "react"
import { NavLink, useNavigate } from "react-router-dom"
import {
  LayoutDashboard, AlertTriangle, Wrench, FileText,
  Settings, LogOut, Cpu, Activity, BarChart3,
  Calendar, ClipboardList, Users, BrainCircuit,
  Zap, Building2, Package, ShieldAlert, ScrollText,
  ChevronLeft, FlaskConical, TrendingUp, Code2
} from "lucide-react"
import { useAuthStore } from "../../store/authStore"
import { useGeneratorsStore } from "../../store/generatorsStore"
import { workOrdersAPI, alertsAPI } from "../../services/api"

// ── تعريف روابط التنقل الكاملة ──
const NAV_SECTIONS = [
  {
    label: "لوحة التحكم",
    items: [
      { to: "/",          icon: LayoutDashboard, label: "نظرة عامة",          badge: null },
      { to: "/generators",icon: Zap,             label: "المولدات",             badge: null },
      { to: "/monitoring",icon: Activity,        label: "المراقبة اللحظية",    badge: null },
    ],
  },
  {
    label: "الذكاء الاصطناعي",
    items: [
      { to: "/predictions", icon: BrainCircuit,  label: "التنبؤات الذكية",      badge: "ai" },
      { to: "/ai-demo",     icon: FlaskConical,   label: "المختبر الحي للتشخيص", badge: null },
      { to: "/alerts",      icon: AlertTriangle,  label: "التنبيهات",             badge: "alerts" },
      { to: "/kpis",        icon: BarChart3,      label: "مؤشرات الأداء KPIs",  badge: null },
    ],
  },
  {
    label: "الصيانة والعمليات",
    items: [
      { to: "/maintenance", icon: Wrench,        label: "سجل الصيانة",          badge: null },
      { to: "/pm-schedule", icon: Calendar,      label: "جدولة الصيانة",        badge: null },
      { to: "/work-orders", icon: ClipboardList, label: "أوامر العمل",          badge: "wo" },
      { to: "/failures",    icon: ShieldAlert,   label: "الأعطال",               badge: null },
      { to: "/spare-parts", icon: Package,       label: "قطع الغيار",           badge: null },
    ],
  },
  {
    label: "الإدارة",
    items: [
      { to: "/roi",           icon: TrendingUp, label: "حاسبة العائد ROI",     badge: null },
      { to: "/organizations", icon: Building2,  label: "المؤسسات والمواقع",    badge: null, allowedRoles: ["admin", "owner", "supervisor"] },
      { to: "/reports",       icon: FileText,   label: "التقارير والتحليلات",  badge: null, allowedRoles: ["admin", "owner", "supervisor"] },
      { to: "/users",         icon: Users,      label: "المستخدمون والصلاحيات", badge: null, allowedRoles: ["admin"] },
      { to: "/audit-logs",    icon: ScrollText, label: "سجل التدقيق",          badge: null, allowedRoles: ["admin"] },
      { to: "/settings",      icon: Settings,   label: "الإعدادات",             badge: null },
      { to: "/developer",     icon: Code2,      label: "نبذة عن المبرمج",       badge: null },
    ],
  },
]

const ROLE_LABELS = {
  admin:      "مدير النظام",
  owner:      "مالك",
  technician: "فني",
  supervisor: "مشرف",
  engineer:   "مهندس",
}

export default function Sidebar({ isSidebarOpen, setIsSidebarOpen }) {
  const { user, logout, hasRole } = useAuthStore()
  const navigate = useNavigate()
  const generators = useGeneratorsStore((s) => s.generators)
  const fetchOverview = useGeneratorsStore((s) => s.fetchOverview)
  const stats = useGeneratorsStore((s) => s.stats())
  const [openWoCount, setOpenWoCount] = useState(0)
  const [activeAlertsCount, setActiveAlertsCount] = useState(0)

  const refreshCounts = () => {
    workOrdersAPI.getStats()
      .then(r => setOpenWoCount((r.data?.open || 0) + (r.data?.in_progress || 0)))
      .catch(() => {})
    alertsAPI.getActive()
      .then(r => setActiveAlertsCount(Array.isArray(r.data) ? r.data.length : 0))
      .catch(() => {})
  }

  useEffect(() => {
    if (generators.length === 0) fetchOverview()
    refreshCounts()
    const timer = setInterval(refreshCounts, 30000)
    window.addEventListener("naba:alerts-updated", refreshCounts)
    return () => {
      clearInterval(timer)
      window.removeEventListener("naba:alerts-updated", refreshCounts)
    }
  }, [])

  const handleLogout = () => {
    logout()
    localStorage.removeItem("spmsdg_token")
    navigate("/login")
  }

  const alertCount = activeAlertsCount
  const systemHealth =
    activeAlertsCount > 0
      ? { dot: "danger", text: `تنبيهات بانتظار التأكيد (${activeAlertsCount})`, bg: "rgba(220,38,38,0.12)", border: "rgba(220,38,38,0.28)", color: "#FCA5A5" }
      : { dot: "normal", text: "النظام يعمل بشكل طبيعي", bg: "rgba(22,163,74,0.08)", border: "rgba(22,163,74,0.15)", color: "var(--status-normal)" }

  return (
    <aside
      className="fixed right-0 top-0 h-full flex flex-col z-[80] transition-all duration-300"
      style={{
        width: isSidebarOpen ? "var(--sidebar-width, 260px)" : "80px",
        background: "var(--primary)",
        borderLeft: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* زر الطي والتوسعة */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        style={{
          position: "absolute",
          top: "1.5rem",
          left: "-12px",
          width: "24px",
          height: "24px",
          borderRadius: "50%",
          background: "var(--primary)",
          border: "1px solid rgba(255,255,255,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          cursor: "pointer",
          zIndex: 80,
          transform: isSidebarOpen ? "rotate(0deg)" : "rotate(180deg)",
          transition: "transform 0.3s ease",
        }}
      >
        <ChevronLeft size={14} />
      </button>
      {/* ── شعار النظام ── */}
      <div
        className={`p-4 ${isSidebarOpen ? '' : 'flex flex-col items-center'}`}
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-center gap-2.5">
          <img
            src="/logo-naba-icon.png"
            alt="شعار نَبَأ — NABA"
            title="نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل | NABA"
            style={{
              width: isSidebarOpen ? 48 : 40,
              height: isSidebarOpen ? 48 : 40,
              borderRadius: "50%",
              objectFit: "cover",
              flexShrink: 0,
              border: "1.5px solid rgba(0,184,217,0.45)",
              boxShadow: "0 0 14px rgba(0,184,217,0.28)",
              transition: "all 0.3s ease"
            }}
          />
          {isSidebarOpen && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1
                  style={{
                    fontWeight: 900,
                    fontSize: "1.2rem",
                    color: "#FFFFFF",
                    lineHeight: 1.1,
                  }}
                >
                  نَبَأ
                </h1>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 800,
                    fontSize: "0.62rem",
                    color: "var(--ai-accent)",
                    background: "rgba(0,184,217,0.14)",
                    border: "1px solid rgba(0,184,217,0.28)",
                    padding: "1px 6px",
                    borderRadius: 6,
                    letterSpacing: "0.06em",
                  }}
                >
                  NABA
                </span>
              </div>
              <p style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.45)", marginTop: 3, lineHeight: 1.25 }}>
                نظام الصيانة التنبؤية الذكي لمولدات الديزل
              </p>
            </div>
          )}
        </div>

        {/* حالة النظام */}
        {isSidebarOpen && (
          <div
            className="mt-3 flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
            style={{
              background: systemHealth.bg,
              border: `1px solid ${systemHealth.border}`,
            }}
          >
            <span className={`pulse-dot ${systemHealth.dot}`} />
            <span style={{ fontSize: "0.7rem", color: systemHealth.color, fontWeight: 600 }}>
              {systemHealth.text}
            </span>
          </div>
        )}
      </div>

      {/* ── إحصائيات المولدات ── */}
      {isSidebarOpen && (
        <div
          className="px-3 py-2.5 grid grid-cols-3 gap-1.5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        >
          {[
            { val: stats.safe,    label: "سليم",  color: "var(--status-normal)" },
            { val: stats.warning, label: "تحذير", color: "var(--status-watch)" },
            { val: stats.danger,  label: "خطر",   color: "var(--status-danger)" },
          ].map(({ val, label, color }) => (
            <div
              key={label}
              className="text-center rounded-lg py-1"
              style={{ background: "rgba(255,255,255,0.04)" }}
            >
              <p
                style={{
                  color,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 800,
                  fontSize: "1.0625rem",
                  lineHeight: 1,
                }}
              >
                {val ?? 0}
              </p>
              <p style={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.35)", fontWeight: 600, marginTop: 2 }}>
                {label}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ── التنقل ── */}
      <nav className="flex-1 py-2 overflow-y-auto no-scrollbar">
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter(item =>
            !item.allowedRoles || hasRole(item.allowedRoles)
          )
          if (visibleItems.length === 0) return null
          return (
            <div key={section.label} className={isSidebarOpen ? "mb-1" : "mb-3"}>
              {isSidebarOpen && <p className="sidebar-section-label">{section.label}</p>}
              {visibleItems.map(({ to, icon: Icon, label, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) => `sidebar-link mx-2 ${isActive ? "active" : ""} ${!isSidebarOpen ? "justify-center px-0 py-3" : ""}`}
                  style={{ marginBottom: 1 }}
                  title={!isSidebarOpen ? label : undefined}
                >
                  <Icon size={isSidebarOpen ? 16 : 20} style={{ flexShrink: 0 }} />
                  {isSidebarOpen && <span style={{ flex: 1, fontSize: "0.8125rem" }}>{label}</span>}

                  {/* بادج التنبيهات */}
                  {isSidebarOpen && badge === "alerts" && alertCount > 0 && (
                    <span className="badge-number">{alertCount > 99 ? "99+" : alertCount}</span>
                  )}
                  {/* بادج أوامر العمل المفتوحة */}
                  {isSidebarOpen && badge === "wo" && openWoCount > 0 && (
                    <span className="badge-number" style={{ background: "rgba(245,158,11,0.2)", color: "#FCD34D" }}>
                      {openWoCount > 99 ? "99+" : openWoCount}
                    </span>
                  )}
                  {/* بادج AI */}
                  {isSidebarOpen && badge === "ai" && (
                    <span
                      style={{
                        fontSize: "0.6rem",
                        fontWeight: 800,
                        background: "rgba(0,184,217,0.2)",
                        color: "var(--ai-accent)",
                        padding: "1px 6px",
                        borderRadius: 99,
                        letterSpacing: "0.04em",
                      }}
                    >
                      AI
                    </span>
                  )}
                  {/* النقاط الحمراء في حالة الطي */}
                  {!isSidebarOpen && badge === "alerts" && alertCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </NavLink>
              ))}
            </div>
          )
        })}
      </nav>

      {/* ── معلومات المستخدم ── */}
      <div
        className="p-3"
        style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
      >
        {/* Avatar + معلومات */}
        <div className={`flex items-center gap-2.5 ${isSidebarOpen ? 'mb-2.5' : 'justify-center mb-4 mt-2'}`}>
          <div
            style={{
              width: isSidebarOpen ? 36 : 40, height: isSidebarOpen ? 36 : 40,
              borderRadius: 9,
              background: "rgba(22,119,255,0.15)",
              border: "1px solid rgba(22,119,255,0.25)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.3s ease",
              overflow: "hidden"
            }}
            title={!isSidebarOpen ? user?.name : undefined}
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="User Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <span
                style={{
                  fontWeight: 800,
                  fontSize: "0.875rem",
                  color: "var(--primary-action)",
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || "م"}
              </span>
            )}
          </div>
          {isSidebarOpen && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: "0.8125rem",
                  fontWeight: 700,
                  color: "#fff",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user?.name || "المستخدم"}
              </p>
              <p style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.4)" }}>
                {ROLE_LABELS[user?.role] || user?.role || "مستخدم"}
              </p>
            </div>
          )}
        </div>

        {/* زر تسجيل الخروج */}
        <button
          onClick={handleLogout}
          title={!isSidebarOpen ? "تسجيل الخروج" : undefined}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: isSidebarOpen ? "flex-start" : "center",
            gap: "0.5rem",
            padding: isSidebarOpen ? "0.4375rem 0.75rem" : "0.5rem 0",
            borderRadius: 8,
            fontSize: "0.8rem",
            fontWeight: 600,
            color: "#FCA5A5",
            background: "rgba(220,38,38,0.08)",
            border: "1px solid rgba(220,38,38,0.15)",
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = "rgba(220,38,38,0.15)"
            e.currentTarget.style.borderColor = "rgba(220,38,38,0.3)"
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "rgba(220,38,38,0.08)"
            e.currentTarget.style.borderColor = "rgba(220,38,38,0.15)"
          }}
        >
          <LogOut size={isSidebarOpen ? 15 : 18} />
          {isSidebarOpen && <span>تسجيل الخروج</span>}
        </button>
      </div>
    </aside>
  )
}
