import { useEffect, useState } from "react"
import { alertsAPI } from "../services/api"
import AlertList from "../components/alerts/AlertList"
import { Filter, BellRing, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from "lucide-react"

const FILTERS = [
  { key: "all",          label: "الكل",       icon: Filter },
  { key: "active",       label: "النشطة",     icon: BellRing },
  { key: "critical",     label: "الحرجة",     icon: XCircle },
  { key: "acknowledged", label: "المعالجة",   icon: CheckCircle2 },
]

const SEVERITY_FILTERS = [
  { key: "all",      label: "كل الأنواع" },
  { key: "critical", label: "حرج" },
  { key: "high",     label: "مرتفع" },
  { key: "medium",   label: "متوسط" },
  { key: "low",      label: "منخفض" },
]

function StatsBar({ alerts }) {
  const total    = alerts.length
  const active   = alerts.filter(a => !a.acknowledged).length
  const critical = alerts.filter(a => a.severity === "critical" && !a.acknowledged).length
  const handled  = alerts.filter(a => a.acknowledged).length

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.875rem", marginBottom: "1.5rem" }}>
      {[
        { label:"إجمالي التنبيهات", val:total,    color:"var(--text-primary)",    bg:"var(--bg-card)" },
        { label:"نشطة",             val:active,   color:"var(--status-watch)",  bg:"rgba(245,158,11,0.06)" },
        { label:"حرجة",             val:critical, color:"var(--status-danger)",   bg:"rgba(220,38,38,0.06)" },
        { label:"تمت معالجتها",     val:handled,  color:"var(--status-normal)",     bg:"rgba(22,163,74,0.06)" },
      ].map(({ label, val, color, bg }) => (
        <div key={label} className="kpi-card" style={{ background: bg }}>
          <p className="kpi-label">{label}</p>
          <p className="kpi-value" style={{ color }}>{val}</p>
        </div>
      ))}
    </div>
  )
}

export default function Alerts() {
  const [alerts,       setAlerts]       = useState([])
  const [loading,      setLoading]      = useState(true)
  const [filter,       setFilter]       = useState("all")
  const [sevFilter,    setSevFilter]    = useState("all")

  const fetchAlerts = async () => {
    setLoading(true)
    try {
      const res = await alertsAPI.getAll({ limit: 200 })
      setAlerts(res.data || [])
    } catch (e) {
      // بيانات تجريبية في حال الفشل
      setAlerts([
        { alert_id: 1, title: "إنذار حرارة عالية", message: "تجاوزت حرارة المولد 100 درجة", severity: "critical", timestamp: new Date(Date.now() - 1000*60*5).toISOString(), acknowledged: false, generator_name: "مولد C3" },
        { alert_id: 2, title: "انخفاض ضغط الزيت", message: "ضغط الزيت انخفض دون المستوى المطلوب", severity: "high", timestamp: new Date(Date.now() - 1000*60*30).toISOString(), acknowledged: false, generator_name: "مولد B2" },
        { alert_id: 3, title: "تذكير صيانة", message: "موعد تغيير الفلاتر", severity: "medium", timestamp: new Date(Date.now() - 1000*60*60*2).toISOString(), acknowledged: true, generator_name: "مولد A1" },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
  }, [])

  const handleAcknowledge = async (id) => {
    try {
      await alertsAPI.acknowledge(id)
      setAlerts(prev => prev.map(a => a.alert_id === id || a.id === id ? { ...a, acknowledged: true } : a))
    } catch (e) {
      setAlerts(prev => prev.map(a => a.alert_id === id || a.id === id ? { ...a, acknowledged: true } : a))
    }
  }

  const filtered = alerts.filter(a => {
    if (filter === "active")       return !a.acknowledged
    if (filter === "critical")     return a.severity === "critical" && !a.acknowledged
    if (filter === "acknowledged") return a.acknowledged
    if (sevFilter !== "all")       return a.severity === sevFilter
    return true
  })

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">سجل التنبيهات والإنذارات</h1>
          <p className="page-subtitle">إدارة وتتبع تنبيهات المولدات والأحداث الطارئة</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchAlerts} disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          تحديث التنبيهات
        </button>
      </div>

      <StatsBar alerts={alerts} />

      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", flexWrap: "wrap", alignItems: "center" }}>
        {/* أزرار الفلترة السريعة */}
        <div style={{ display: "flex", gap: "0.25rem", background: "var(--bg-secondary)", padding: "0.25rem", borderRadius: "var(--radius-md)" }}>
          {FILTERS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={{
                display: "flex", alignItems: "center", gap: "0.375rem",
                padding: "0.5rem 0.75rem", borderRadius: "var(--radius-sm)",
                fontSize: "0.8125rem", fontWeight: 600, fontFamily: "inherit",
                background: filter === key ? "var(--bg-card)" : "transparent",
                color: filter === key ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: filter === key ? "var(--shadow-xs)" : "none",
                border: "none", cursor: "pointer", transition: "all 0.2s"
              }}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <select
          value={sevFilter}
          onChange={e => setSevFilter(e.target.value)}
          className="select"
          style={{ width: "auto", minWidth: 160 }}
        >
          {SEVERITY_FILTERS.map(({ key, label }) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <AlertList
        alerts={filtered}
        onAcknowledge={handleAcknowledge}
        loading={loading}
      />
    </div>
  )
}
