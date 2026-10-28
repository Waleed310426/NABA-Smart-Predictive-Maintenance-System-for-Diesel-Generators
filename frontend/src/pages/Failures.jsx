import { useEffect, useState } from "react"
import { failuresAPI } from "../services/api"
import { ShieldAlert, Plus, Search, Clock, Calendar, RefreshCw, BrainCircuit, Wrench } from "lucide-react"

const TYPE_LABELS = {
  mechanical: "ميكانيكي",
  electrical: "كهربائي",
  fuel: "وقود",
  cooling: "تبريد",
  unknown: "غير محدد",
}

const SEVERITY_COLORS = {
  minor:       { bg: "rgba(34,197,94,0.08)",  color: "var(--status-normal)" },
  major:       { bg: "rgba(245,158,11,0.08)", color: "var(--status-watch)" },
  critical:    { bg: "rgba(220,38,38,0.08)",  color: "var(--status-danger)" },
  catastrophic:{ bg: "rgba(220,38,38,0.15)",  color: "var(--status-danger)" },
}

function fmt(iso) {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("ar-IQ", { year: "numeric", month: "short", day: "numeric" })
}

export default function Failures() {
  const [failures, setFailures] = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState("")

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await failuresAPI.getAll()
      setFailures(res.data || [])
    } catch {
      // بيانات احتياطية
      setFailures([
        { failure_id: "1", generator_name: "مولد C3", failure_time: new Date(Date.now() - 86400000*15).toISOString(), failure_type: "cooling",    component: "ثرموستات",   downtime_hours: 4.5,  repair_cost: 185000, ai_predicted: true,  prediction_accuracy: 87, severity: "major",    is_resolved: true },
        { failure_id: "2", generator_name: "مولد B2", failure_time: new Date(Date.now() - 86400000*30).toISOString(), failure_type: "mechanical", component: "سير التوزيع",downtime_hours: 12.0, repair_cost: 450000, ai_predicted: true,  prediction_accuracy: 91, severity: "critical", is_resolved: true },
        { failure_id: "3", generator_name: "مولد A1", failure_time: new Date(Date.now() - 86400000*45).toISOString(), failure_type: "electrical", component: "ريلي تشغيل", downtime_hours: 1.5,  repair_cost: 95000,  ai_predicted: false, prediction_accuracy: null, severity: "minor", is_resolved: true },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [])

  const filtered = failures.filter(f =>
    !search ||
    (f.generator_name || "").includes(search) ||
    (f.failure_type || "").includes(search) ||
    (f.component || "").includes(search)
  )

  const totalDowntime = failures.reduce((s, f) => s + (f.downtime_hours || 0), 0)
  const totalCost     = failures.reduce((s, f) => s + (f.repair_cost || 0), 0)
  const aiPredicted   = failures.filter(f => f.ai_predicted).length
  const avgAccuracy   = failures.filter(f => f.prediction_accuracy).length
    ? (failures.reduce((s, f) => s + (f.prediction_accuracy || 0), 0) / failures.filter(f => f.prediction_accuracy).length).toFixed(0)
    : 0

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Failure Logs <span style={{fontSize: "0.8rem", color: "var(--text-muted)", marginLeft: "8px"}}>سجل الأعطال</span></h1>
          <p className="page-subtitle">Track and analyze generator failures to improve prediction accuracy <span style={{display: "block", fontSize: "0.7rem", marginTop: "2px"}}>تتبع وتحليل أعطال المولدات لتحسين دقة التنبؤ</span></p>
        </div>
        <button className="btn btn-secondary" onClick={fetch} disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> تحديث
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.875rem", marginBottom: "1.5rem" }}>
        {[
          { label: <>Total Failures <span style={{display: "block", fontSize: "0.6rem", marginTop: "2px", fontWeight:"normal"}}>إجمالي الأعطال</span></>,   value: failures.length,                       color: "var(--text-primary)" },
          { label: <>AI Predicted <span style={{display: "block", fontSize: "0.6rem", marginTop: "2px", fontWeight:"normal"}}>تنبأ بها الذكاء</span></>,  value: `${aiPredicted} / ${failures.length}`, color: "var(--ai-accent)" },
          { label: <>Total Downtime <span style={{display: "block", fontSize: "0.6rem", marginTop: "2px", fontWeight:"normal"}}>إجمالي التوقف</span></>,    value: `${totalDowntime.toFixed(1)} h`,    color: "var(--status-watch)" },
          { label: <>Prediction Accuracy <span style={{display: "block", fontSize: "0.6rem", marginTop: "2px", fontWeight:"normal"}}>دقة التنبؤ</span></>,       value: `${avgAccuracy}%`,                     color: "var(--status-normal)" },
        ].map(({ label, value, color }, i) => (
          <div key={i} className="kpi-card">
            <p className="kpi-label">{label}</p>
            <p className="kpi-value" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* بحث */}
      <div className="search-input mb-4" style={{ maxWidth: 340 }}>
        <input placeholder="بحث في الأعطال..." value={search} onChange={e => setSearch(e.target.value)} />
        <Search size={15} />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
          <RefreshCw size={24} className="animate-spin" style={{ margin: "0 auto 0.5rem" }} />
          <p>جار تحميل البيانات...</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>المولد والمكوّن</th>
                <th>التاريخ</th>
                <th>نوع العطل</th>
                <th>الخطورة</th>
                <th>وقت التوقف</th>
                <th>التكلفة (IQD)</th>
                <th>تنبأ به AI</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>لا توجد نتائج</td></tr>
              ) : filtered.map(f => {
                const sev = SEVERITY_COLORS[f.severity] || SEVERITY_COLORS.minor
                return (
                  <tr key={f.failure_id}>
                    <td>
                      <p style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--text-primary)" }}>{f.generator_name || "—"}</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                        <Wrench size={11} style={{ color: "var(--text-light)" }} />
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{f.component || "—"}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={13} style={{ color: "var(--text-light)" }} />
                        <span style={{ fontSize: "0.8125rem" }}>{fmt(f.failure_time)}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-danger">{TYPE_LABELS[f.failure_type] || f.failure_type}</span>
                    </td>
                    <td>
                      <span style={{
                        fontSize: "0.75rem", fontWeight: 700, padding: "2px 8px", borderRadius: 99,
                        background: sev.bg, color: sev.color, display: "inline-block",
                      }}>{f.severity}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Clock size={13} style={{ color: "var(--text-light)" }} />
                        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, fontSize: "0.875rem", color: "var(--status-watch)" }}>
                          {f.downtime_hours?.toFixed(1) || "—"} ساعة
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700, color: "var(--status-danger)", fontSize: "0.875rem" }}>
                        {f.repair_cost ? (f.repair_cost / 1000).toFixed(0) + " K" : "—"}
                      </span>
                    </td>
                    <td>
                      {f.ai_predicted ? (
                        <div>
                          <span className="badge badge-ai" style={{ display: "flex", alignItems: "center", gap: 4, width: "fit-content" }}>
                            <BrainCircuit size={11} /> نعم ✓
                          </span>
                          {f.prediction_accuracy && (
                            <p style={{ fontSize: "0.65rem", color: "var(--ai-accent)", marginTop: 2 }}>
                              دقة {f.prediction_accuracy.toFixed(0)}%
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="badge badge-offline">لا</span>
                      )}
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
