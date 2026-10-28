import { CheckCircle2, Clock, AlertTriangle, XCircle, ChevronLeft } from "lucide-react"
import { useNavigate } from "react-router-dom"

const SEVERITY_CONFIG = {
  critical: {
    icon:    XCircle,
    color:   "var(--status-danger)",
    bg:      "rgba(220,38,38,0.06)",
    border:  "rgba(220,38,38,0.2)",
    label:   "حرج",
  },
  high: {
    icon:    AlertTriangle,
    color:   "var(--status-warning)",
    bg:      "rgba(234,88,12,0.06)",
    border:  "rgba(234,88,12,0.2)",
    label:   "مرتفع",
  },
  medium: {
    icon:    AlertTriangle,
    color:   "var(--status-watch)",
    bg:      "rgba(245,158,11,0.06)",
    border:  "rgba(245,158,11,0.2)",
    label:   "متوسط",
  },
  low: {
    icon:    AlertTriangle,
    color:   "var(--primary-action)",
    bg:      "rgba(22,119,255,0.05)",
    border:  "rgba(22,119,255,0.15)",
    label:   "منخفض",
  },
  info: {
    icon:    AlertTriangle,
    color:   "var(--ai-accent)",
    bg:      "var(--ai-bg)",
    border:  "var(--ai-border)",
    label:   "معلومة",
  }
}

function timeAgo(timestamp) {
  if (!timestamp) return "—"
  const diff = Date.now() - new Date(timestamp).getTime()
  const mins  = Math.floor(diff / 60000)
  if (mins < 1)   return "الآن"
  if (mins < 60)  return `منذ ${mins} دقيقة`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)   return `منذ ${hrs} ساعة`
  const days = Math.floor(hrs / 24)
  return `منذ ${days} يوم`
}

function AlertItem({ alert, onAcknowledge }) {
  const navigate  = useNavigate()
  const cfg       = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.medium
  const SeverityIcon = cfg.icon

  return (
    <div
      className="alert-banner animate-slide-down"
      style={{
        background: alert.acknowledged ? "var(--bg-card)" : cfg.bg,
        borderColor: alert.acknowledged ? "var(--border-subtle)" : cfg.border,
        opacity: alert.acknowledged ? 0.7 : 1,
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          width: 32, height: 32, borderRadius: 8,
          background: alert.acknowledged ? "var(--bg-secondary)" : `${cfg.color}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0
        }}
      >
        <SeverityIcon size={16} style={{ color: alert.acknowledged ? "var(--text-muted)" : cfg.color }} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <h4 style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--text-primary)" }}>{alert.title}</h4>
          <span style={{
            fontSize: "0.65rem", fontWeight: 800, padding: "2px 6px", borderRadius: 99,
            background: `${cfg.color}15`, color: cfg.color
          }}>
            {cfg.label}
          </span>
          {alert.escalated && (
            <span style={{ fontSize: "0.65rem", fontWeight: 800, padding: "2px 6px", borderRadius: 99, background: "rgba(139,92,246,0.15)", color: "#8B5CF6" }}>
              مُصعَّد
            </span>
          )}
        </div>

        <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
          {alert.message_ar || alert.message}
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--text-muted)" }}>
            <Clock size={12} />
            <span style={{ fontSize: "0.75rem" }}>{timeAgo(alert.timestamp)}</span>
          </div>
          {alert.generator_name && (
            <button
              className="btn btn-ghost btn-sm"
              style={{ padding: 0, fontSize: "0.75rem", color: "var(--primary-action)" }}
              onClick={() => navigate(`/generators/${alert.generator_id}`)}
            >
              {alert.generator_name} <ChevronLeft size={12} />
            </button>
          )}
        </div>
      </div>

      <div style={{ flexShrink: 0 }}>
        {alert.acknowledged ? (
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--status-normal)" }}>
            <CheckCircle2 size={16} />
            <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>تمت المعالجة</span>
          </div>
        ) : (
          <button
            className="btn btn-sm"
            style={{
              background: "#fff",
              color: cfg.color,
              borderColor: cfg.border,
            }}
            onClick={() => onAcknowledge?.(alert.alert_id)}
          >
            تأكيد الاستلام
          </button>
        )}
      </div>
    </div>
  )
}

export default function AlertList({ alerts = [], onAcknowledge, loading = false }) {
  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
      </div>
    )
  }

  if (alerts.length === 0) {
    return (
      <div className="empty-state card">
        <div className="empty-state-icon" style={{ color: "var(--status-normal)", background: "rgba(22,163,74,0.1)" }}>
          <CheckCircle2 size={32} />
        </div>
        <h3>لا توجد تنبيهات</h3>
        <p>جميع المولدات تعمل بشكل طبيعي ولا توجد أي مشاكل مسجلة.</p>
      </div>
    )
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {alerts.map(a => <AlertItem key={a.alert_id || a.id} alert={a} onAcknowledge={onAcknowledge} />)}
    </div>
  )
}
