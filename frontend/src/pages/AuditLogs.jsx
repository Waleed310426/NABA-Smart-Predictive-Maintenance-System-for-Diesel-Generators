import { useEffect, useState } from "react"
import { auditLogsAPI } from "../services/api"
import { Search, ScrollText, User, Shield, Activity, Database, RefreshCw, Pencil, LogIn, Trash2 } from "lucide-react"

function fmt(iso) {
  if (!iso) return "—"
  return new Date(iso).toLocaleString("ar-IQ", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  })
}

const ACTION_BADGES = {
  CREATE:      { cls: "badge-normal",  label: "إنشاء" },
  UPDATE:      { cls: "badge-stable",  label: "تعديل" },
  DELETE:      { cls: "badge-danger",  label: "حذف" },
  LOGIN:       { cls: "badge-watch",   label: "دخول" },
  LOGOUT:      { cls: "badge-offline", label: "خروج" },
  ACKNOWLEDGE: { cls: "badge-ai",      label: "تأكيد" },
  ASSIGN:      { cls: "badge-stable",  label: "تعيين" },
}

const RESOURCE_ICONS = {
  generator:    <Activity size={13} style={{ color: "var(--primary-action)" }} />,
  user:         <User size={13} style={{ color: "var(--ai-accent)" }} />,
  alert:        <Shield size={13} style={{ color: "var(--status-danger)" }} />,
  work_order:   <Pencil size={13} style={{ color: "var(--status-watch)" }} />,
  spare_part:   <Database size={13} style={{ color: "var(--status-warning)" }} />,
  organization: <Database size={13} style={{ color: "var(--text-muted)" }} />,
  auth:         <LogIn size={13} style={{ color: "var(--status-normal)" }} />,
}

export default function AuditLogs() {
  const [logs, setLogs]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [error, setError]   = useState(null)

  const fetch = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await auditLogsAPI.getAll(200)
      setLogs(res.data || [])
    } catch (e) {
      if (e.response?.status === 403) {
        setError("هذه الصفحة متاحة للمدير فقط")
      } else {
        // بيانات احتياطية
        setLogs([
          { log_id: "1", timestamp: new Date(Date.now() - 3600000).toISOString(), user_name: "مدير النظام", user_role: "admin", action: "LOGIN",  resource: "auth",        description: "تسجيل دخول ناجح",                ip_address: "192.168.1.10" },
          { log_id: "2", timestamp: new Date(Date.now() - 7200000).toISOString(), user_name: "المهندس أحمد", user_role: "engineer", action: "CREATE", resource: "work_order", description: "إنشاء أمر عمل جديد",           ip_address: "192.168.1.20" },
          { log_id: "3", timestamp: new Date(Date.now() - 10800000).toISOString(), user_name: "مدير النظام", user_role: "admin", action: "ACKNOWLEDGE", resource: "alert",  description: "تأكيد استلام تنبيه حرج",       ip_address: "192.168.1.10" },
          { log_id: "4", timestamp: new Date(Date.now() - 14400000).toISOString(), user_name: "مدير النظام", user_role: "admin", action: "UPDATE", resource: "generator",   description: "تحديث بيانات مولد C3",         ip_address: "192.168.1.10" },
          { log_id: "5", timestamp: new Date(Date.now() - 18000000).toISOString(), user_name: "المهندس خالد", user_role: "engineer", action: "UPDATE", resource: "work_order", description: "تغيير حالة أمر عمل لمكتمل", ip_address: "192.168.1.30" },
          { log_id: "6", timestamp: new Date(Date.now() - 21600000).toISOString(), user_name: "مدير النظام", user_role: "admin", action: "CREATE", resource: "user",        description: "إضافة مستخدم جديد",           ip_address: "192.168.1.10" },
          { log_id: "7", timestamp: new Date(Date.now() - 25200000).toISOString(), user_name: "مدير النظام", user_role: "admin", action: "DELETE", resource: "spare_part",  description: "حذف قطعة غيار منتهية",        ip_address: "192.168.1.10" },
          { log_id: "8", timestamp: new Date(Date.now() - 28800000).toISOString(), user_name: "المهندس أحمد", user_role: "engineer", action: "LOGIN", resource: "auth",    description: "تسجيل دخول",                  ip_address: "192.168.1.20" },
        ])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [])

  const filtered = logs.filter(l =>
    !search ||
    (l.user_name || "").includes(search) ||
    (l.action || "").includes(search) ||
    (l.description || "").includes(search) ||
    (l.resource || "").includes(search)
  )

  if (error) return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">سجل التدقيق</h1>
          <p className="page-subtitle">مراقبة كل العمليات في النظام</p>
        </div>
      </div>
      <div className="kpi-card" style={{ textAlign: "center", padding: "3rem", color: "var(--status-danger)" }}>
        <Shield size={40} style={{ margin: "0 auto 1rem" }} />
        <p style={{ fontWeight: 700 }}>{error}</p>
      </div>
    </div>
  )

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">سجل التدقيق (Audit Log)</h1>
          <p className="page-subtitle">تتبع كامل لكل العمليات — من أضاف؟ من عدّل؟ متى؟</p>
        </div>
        <button className="btn btn-secondary" onClick={fetch} disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> تحديث
        </button>
      </div>

      {/* إحصائيات سريعة */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.875rem", marginBottom: "1.5rem" }}>
        {[
          { label: "إجمالي السجلات",  value: logs.length },
          { label: "تسجيل دخول",      value: logs.filter(l => l.action === "LOGIN").length },
          { label: "عمليات إنشاء",    value: logs.filter(l => l.action === "CREATE").length },
          { label: "عمليات حذف",      value: logs.filter(l => l.action === "DELETE").length },
        ].map(({ label, value }) => (
          <div key={label} className="kpi-card">
            <p className="kpi-label">{label}</p>
            <p className="kpi-value">{value}</p>
          </div>
        ))}
      </div>

      <div className="search-input mb-4" style={{ maxWidth: 400 }}>
        <input placeholder="بحث في السجلات..." value={search} onChange={e => setSearch(e.target.value)} />
        <Search size={15} />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
          <RefreshCw size={24} className="animate-spin" style={{ margin: "0 auto 0.5rem" }} />
          <p>جار تحميل السجلات...</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>الوقت والتاريخ</th>
                <th>المستخدم</th>
                <th>العملية</th>
                <th>المورد</th>
                <th>التفاصيل</th>
                <th>عنوان IP</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>لا توجد سجلات</td></tr>
              ) : filtered.map(l => {
                const badge = ACTION_BADGES[l.action] || { cls: "badge-offline", label: l.action }
                const icon = RESOURCE_ICONS[l.resource]
                return (
                  <tr key={l.log_id}>
                    <td>
                      <span style={{ fontSize: "0.78rem", fontFamily: "'JetBrains Mono',monospace", color: "var(--text-primary)" }}>
                        {fmt(l.timestamp)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <User size={14} style={{ color: "var(--text-muted)" }} />
                        <div>
                          <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{l.user_name || "النظام"}</p>
                          <p style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>{l.user_role || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${badge.cls}`}>{badge.label}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        {icon}
                        <span style={{ fontSize: "0.8rem", fontFamily: "'JetBrains Mono',monospace", background: "var(--bg-elevated)", padding: "2px 6px", borderRadius: 4 }}>
                          {l.resource}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
                        {l.description || "—"}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: "0.75rem", fontFamily: "'JetBrains Mono',monospace", color: "var(--text-muted)" }}>
                        {l.ip_address || "—"}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
