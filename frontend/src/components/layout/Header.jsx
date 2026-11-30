import { useState, useRef, useEffect } from "react"
import { Bell, Settings, LogOut, Cpu, CheckCircle2, AlertTriangle } from "lucide-react"
import { useAuthStore } from "../../store/authStore"
import { useNavigate } from "react-router-dom"
import { alertsAPI } from "../../services/api"
import GlobalSearch from "./GlobalSearch"

const ROLE_LABELS = {
  admin: "مدير النظام",
  owner: "مالك",
  supervisor: "مشرف",
  engineer: "مهندس صيانة",
  technician: "فني صيانة",
}

export default function Header() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const [showNotifications, setShowNotifications] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [activeAlerts, setActiveAlerts] = useState([])
  const notifRef = useRef(null)
  const userMenuRef = useRef(null)

  const fetchActiveAlerts = async () => {
    try {
      const res = await alertsAPI.getActive()
      setActiveAlerts(Array.isArray(res.data) ? res.data : [])
    } catch {
      // ignore transient error in header polling
    }
  }

  useEffect(() => {
    fetchActiveAlerts()
    const timer = setInterval(fetchActiveAlerts, 30000)
    window.addEventListener("naba:alerts-updated", fetchActiveAlerts)
    return () => {
      clearInterval(timer)
      window.removeEventListener("naba:alerts-updated", fetchActiveAlerts)
    }
  }, [])

  // إغلاق القوائم عند النقر خارجها
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setShowNotifications(false)
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setShowUserMenu(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleMarkAllRead = async () => {
    try {
      await Promise.all(
        activeAlerts.slice(0, 10).map(a => alertsAPI.acknowledge(a.alert_id || a.id).catch(() => null))
      )
      setActiveAlerts([])
      window.dispatchEvent(new Event("naba:alerts-updated"))
    } finally {
      setShowNotifications(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  return (
    <header
      style={{
        height: "var(--header-height, 60px)",
        position: "sticky",
        top: 0,
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border-subtle)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1.5rem",
        zIndex: 70,
      }}
    >
      {/* ── قسم البحث واسم النظام ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: "1rem", minWidth: 0 }}>
        <div style={{ flex: 1, maxWidth: 420 }}>
          <GlobalSearch />
        </div>
        <div
          className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full"
          style={{
            background: "rgba(11,31,58,0.04)",
            border: "1px solid var(--border-subtle)",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontWeight: 900, fontSize: "0.85rem", color: "var(--primary)" }}>نَبَأ</span>
          <span style={{ color: "var(--border-strong)", fontSize: "0.75rem" }}>—</span>
          <span style={{ fontSize: "0.74rem", fontWeight: 600, color: "var(--text-secondary)" }}>
            نظام الصيانة التنبؤية الذكي لمولدات الديزل
          </span>
        </div>
      </div>

      {/* ── أدوات المستخدم والإشعارات ── */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>

        {/* زر الذكاء الاصطناعي السريع */}
        <button
          className="btn-ai"
          style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            padding: "0.375rem 0.75rem", borderRadius: "var(--radius-md)",
            fontSize: "0.75rem", fontWeight: 700, border: "1px solid var(--ai-border)"
          }}
          onClick={() => navigate("/predictions")}
        >
          <Cpu size={14} />
          <span>تحليل الذكاء الاصطناعي</span>
        </button>

        <div style={{ width: 1, height: 24, background: "var(--border-subtle)" }} />

        {/* الإشعارات */}
        <div style={{ position: "relative" }} ref={notifRef}>
          <button
            onClick={() => {
              const next = !showNotifications
              setShowNotifications(next)
              if (next) fetchActiveAlerts()
            }}
            style={{
              position: "relative", width: 36, height: 36,
              borderRadius: "50%", background: showNotifications ? "var(--bg-elevated)" : "transparent",
              border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--text-secondary)", transition: "background 0.2s"
            }}
            onMouseEnter={e => !showNotifications && (e.currentTarget.style.background = "var(--bg-secondary)")}
            onMouseLeave={e => !showNotifications && (e.currentTarget.style.background = "transparent")}
            title="التنبيهات النشطة"
          >
            <Bell size={18} />
            {activeAlerts.length > 0 && (
              <span
                style={{
                  position: "absolute", top: 7, right: 7,
                  width: 9, height: 9, borderRadius: "50%",
                  background: "var(--status-danger)", border: "2px solid #fff"
                }}
              />
            )}
          </button>

          {/* لوحة الإشعارات المنسدلة */}
          {showNotifications && (
            <div
              style={{
                position: "absolute", top: "calc(100% + 0.5rem)", left: 0,
                width: 340, background: "var(--bg-card)",
                borderRadius: "var(--radius-lg)", border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-lg)", overflow: "hidden",
                animation: "slideDown 0.2s ease-out"
              }}
            >
              <div style={{ padding: "0.875rem 1rem", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontSize: "0.875rem", fontWeight: 700 }}>
                  التنبيهات النشطة ({activeAlerts.length})
                </h3>
                {activeAlerts.length > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    style={{ fontSize: "0.75rem", color: "var(--primary-action)", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}
                  >
                    تحديد الكل كمقروء
                  </button>
                )}
              </div>
              <div style={{ maxHeight: 320, overflowY: "auto", display: "flex", flexDirection: "column" }}>
                {activeAlerts.length === 0 ? (
                  <div style={{ padding: "1.5rem 1rem", textAlign: "center", color: "var(--text-muted)" }}>
                    <CheckCircle2 size={24} style={{ color: "var(--status-normal)", margin: "0 auto 0.5rem" }} />
                    <p style={{ fontSize: "0.8125rem", fontWeight: 600 }}>لا توجد تنبيهات نشطة حالياً</p>
                  </div>
                ) : (
                  activeAlerts.slice(0, 6).map((a) => (
                    <button
                      key={a.alert_id || a.id}
                      onClick={() => { setShowNotifications(false); navigate("/alerts") }}
                      style={{
                        width: "100%", padding: "0.875rem 1rem",
                        borderBottom: "1px solid var(--border-subtle)",
                        background: a.severity === "critical" ? "rgba(220,38,38,0.04)" : "rgba(22,119,255,0.03)",
                        display: "flex", gap: "0.75rem", border: "none", cursor: "pointer",
                        textAlign: "right", transition: "background 0.2s"
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg-secondary)"}
                      onMouseLeave={(e) => e.currentTarget.style.background = a.severity === "critical" ? "rgba(220,38,38,0.04)" : "rgba(22,119,255,0.03)"}
                    >
                      <AlertTriangle
                        size={16}
                        style={{
                          color: a.severity === "critical" ? "var(--status-danger)" : "var(--status-warning)",
                          flexShrink: 0,
                          marginTop: 2,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.125rem" }}>
                          {a.title}
                        </p>
                        <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                          {a.message_ar || a.message}
                        </p>
                        <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                          {a.timestamp ? new Date(a.timestamp).toLocaleString("ar") : ""}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <div style={{ padding: "0.75rem", textAlign: "center", borderTop: "1px solid var(--border-subtle)", background: "var(--bg-secondary)" }}>
                <button
                  onClick={() => { setShowNotifications(false); navigate("/alerts") }}
                  style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-primary)", background: "none", border: "none", cursor: "pointer", width: "100%", padding: "0.25rem" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "var(--primary-action)"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-primary)"}
                >
                  عرض كل التنبيهات
                </button>
              </div>
            </div>
          )}
        </div>

        {/* قائمة المستخدم */}
        <div style={{ position: "relative" }} ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              background: showUserMenu ? "var(--bg-elevated)" : "transparent",
              border: "1px solid transparent", borderRadius: 99, padding: "2px 8px 2px 2px",
              cursor: "pointer", transition: "background 0.2s"
            }}
            onMouseEnter={e => !showUserMenu && (e.currentTarget.style.background = "var(--bg-secondary)")}
            onMouseLeave={e => !showUserMenu && (e.currentTarget.style.background = "transparent")}
          >
            <div
              style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "var(--primary-light)", color: "var(--primary-action)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: "0.8125rem", fontFamily: "'JetBrains Mono',monospace",
                overflow: "hidden"
              }}
            >
              {user?.avatar ? (
                <img src={user.avatar} alt="User Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || "م"
              )}
            </div>
          </button>

          {/* القائمة المنسدلة */}
          {showUserMenu && (
            <div
              style={{
                position: "absolute", top: "calc(100% + 0.5rem)", left: 0,
                width: 220, background: "var(--bg-card)",
                borderRadius: "var(--radius-lg)", border: "1px solid var(--border-subtle)",
                boxShadow: "var(--shadow-lg)", overflow: "hidden",
                animation: "slideDown 0.2s ease-out"
              }}
            >
              <div style={{ padding: "1rem", borderBottom: "1px solid var(--border-subtle)" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {user?.name || "المستخدم"}
                </p>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 2 }}>
                  {ROLE_LABELS[user?.role] || user?.role || "مستخدم"}
                </p>
              </div>
              <div style={{ padding: "0.5rem" }}>
                <button
                  onClick={() => { setShowUserMenu(false); navigate("/settings") }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: "0.5rem",
                    padding: "0.5rem 0.75rem", borderRadius: "var(--radius-sm)",
                    background: "transparent", border: "none", cursor: "pointer",
                    fontSize: "0.8125rem", color: "var(--text-secondary)", textAlign: "right"
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg-secondary)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <Settings size={15} /> إعدادات الحساب
                </button>
              </div>
              <div style={{ padding: "0.5rem", borderTop: "1px solid var(--border-subtle)" }}>
                <button
                  onClick={handleLogout}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: "0.5rem",
                    padding: "0.5rem 0.75rem", borderRadius: "var(--radius-sm)",
                    background: "transparent", border: "none", cursor: "pointer",
                    fontSize: "0.8125rem", color: "var(--status-danger)", textAlign: "right"
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,0.06)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <LogOut size={15} /> تسجيل الخروج
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
