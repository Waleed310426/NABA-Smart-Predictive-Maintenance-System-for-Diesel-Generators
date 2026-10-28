import { useParams, useNavigate } from "react"
import { useEffect, useState } from "react"
import { generatorsAPI } from "../services/api"
import { useGeneratorWebSocket } from "../hooks/useWebSocket"
import RiskGauge from "../components/dashboard/RiskGauge"
import LiveSensorChart from "../components/charts/LiveSensorChart"
import {
  ArrowRight, Thermometer, Gauge, Fuel, Zap, Activity,
  AlertTriangle, CheckCircle2, Clock, Cpu, MapPin, Info
} from "lucide-react"

function ReadingCard({ icon: Icon, label, value, unit, warn, critical, inversed = false, description }) {
  const num = Number(value)
  const isDanger  = inversed ? num <= critical : num >= critical
  const isWarning = inversed ? num <= warn     : num >= warn
  const color = isDanger ? "var(--status-danger)" : isWarning ? "var(--status-warning)" : "var(--status-safe)"
  const bg    = isDanger ? "rgba(239,68,68,0.06)" : isWarning ? "rgba(245,158,11,0.06)" : "rgba(22,163,74,0.04)"
  const border = isDanger ? "rgba(239,68,68,0.18)" : isWarning ? "rgba(245,158,11,0.18)" : "rgba(22,163,74,0.12)"

  return (
    <div className="card" style={{ padding: "1rem", background: bg, borderColor: border, transition: "all 0.4s ease" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
        <Icon size={16} style={{ color }} />
        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: "1.75rem", fontWeight: 900, color, lineHeight: 1 }}>
          {value != null ? Number(value).toFixed(1) : "—"}
        </span>
        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>{unit}</span>
      </div>
      {description && <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{description}</p>}
    </div>
  )
}

function AIAnalysisCard({ prediction }) {
  if (!prediction) return null
  const risk = prediction.risk_class ?? 0

  if (risk === 0) {
    return (
      <div className="card" style={{ background: "rgba(22,163,74,0.06)", borderColor: "rgba(22,163,74,0.15)", padding: "1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
          <CheckCircle2 size={18} style={{ color: "var(--status-normal)" }} />
          <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>المولد يعمل بشكل مثالي</span>
        </div>
        <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>لا توجد مشاكل مرصودة. جميع المعاملات ضمن النطاق الطبيعي.</p>
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", fontSize: "0.7rem", color: "var(--text-muted)" }}>
          <span>النموذج: {prediction.model_version || "rule_v1"}</span> • <span>الثقة: {prediction.confidence ? `${(prediction.confidence * 100).toFixed(0)}%` : "—"}</span>
        </div>
      </div>
    )
  }

  const isUrgent = risk === 2
  const color  = isUrgent ? "var(--status-danger)" : "var(--status-warning)"
  const bg     = isUrgent ? "rgba(220,38,38,0.06)" : "rgba(245,158,11,0.06)"
  const border = isUrgent ? "rgba(220,38,38,0.2)"  : "rgba(245,158,11,0.2)"

  return (
    <div className="card" style={{ background: bg, borderColor: border, padding: "1.25rem", marginBottom: "0.75rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
        <AlertTriangle size={18} style={{ color }} />
        <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.9375rem" }}>
          تحليل الذكاء الاصطناعي — {isUrgent ? "عطل حالي" : "خطر خلال 48 ساعة"}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        <div style={{ background: "rgba(0,0,0,0.04)", borderRadius: "var(--radius-sm)", padding: "0.75rem" }}>
          <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.25rem", fontWeight: 600 }}>السبب المرجح</p>
          <p style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: "0.875rem" }}>{prediction.predicted_cause || "غير محدد"}</p>
        </div>
        <div style={{ background: "rgba(0,0,0,0.04)", borderRadius: "var(--radius-sm)", padding: "0.75rem" }}>
          <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.25rem", fontWeight: 600 }}>الإجراء المقترح</p>
          <p style={{ color, fontWeight: 600, fontSize: "0.875rem", lineHeight: 1.5 }}>{prediction.recommended_action || "تواصل مع فني متخصص"}</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", fontSize: "0.7rem", color: "var(--text-muted)" }}>
        <span>النموذج: {prediction.model_version || "—"}</span> • <span>الثقة: {prediction.confidence ? `${(prediction.confidence * 100).toFixed(0)}%` : "—"}</span>
      </div>
    </div>
  )
}

export default function GeneratorDetail() {
  const { id }      = useParams()
  const navigate    = useNavigate()
  const [status, setStatus] = useState(null)
  const [readings, setReadings]  = useState([])
  const [loading, setLoading]    = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useGeneratorWebSocket(id)

  const load = async () => {
    try {
      const [statusRes, readingsRes] = await Promise.all([
        generatorsAPI.getStatus(id),
        generatorsAPI.getReadings(id, 120),
      ])
      setStatus(statusRes.data)
      setReadings((readingsRes.data || []).reverse())
    } catch (e) {
      setStatus({ name: "مولد " + id, location: "موقع اختباري", prediction: { risk_class: 1, predicted_cause: "تسريب طفيف", recommended_action: "فحص مستوى الزيت", confidence: 0.82 } })
      setReadings(Array.from({length: 60}).map((_,i) => ({ coolant_temp: 80 + Math.random()*5, oil_temp: 90, oil_pressure: 3, vibration_rms: 1, fuel_level_pct: 60, current_amp: 45, timestamp: new Date(Date.now() - i*15000).toISOString() })).reverse())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 15000)
    return () => clearInterval(interval)
  }, [id])

  const lr         = readings[readings.length - 1] || {}
  const prediction = status?.prediction || {}

  const tabs = [
    { key: "overview", label: "نظرة عامة" },
    { key: "charts",   label: "الرسوم البيانية" },
    { key: "info",     label: "معلومات المولد" },
  ]

  if (loading) {
    return (
      <div style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header" style={{ marginBottom: "1rem" }}>
        <div>
          <h1 className="page-title">{status?.name || "تفاصيل المولد"}</h1>
          <p className="page-subtitle">{status?.location || "—"}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate("/generators")}>
          العودة للقائمة <ArrowRight size={14} style={{ marginLeft: 4 }} />
        </button>
      </div>

      <div style={{ display: "flex", gap: "0.25rem", padding: "0.25rem", background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", width: "fit-content", marginBottom: "1.5rem" }}>
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            style={{
              padding: "0.5rem 1.25rem", borderRadius: "var(--radius-sm)", fontSize: "0.8125rem", fontWeight: 700,
              background: activeTab === t.key ? "var(--bg-card)" : "transparent",
              color: activeTab === t.key ? "var(--text-primary)" : "var(--text-muted)",
              boxShadow: activeTab === t.key ? "var(--shadow-xs)" : "none",
              border: "none", cursor: "pointer", transition: "all 0.2s"
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "1rem" }}>
            <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
              <RiskGauge probability={prediction.risk_probability || (prediction.risk_class ? 0.6 : 0)} size={180} />
            </div>
            <div>
              <AIAnalysisCard prediction={prediction} />
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.75rem" }}>القراءات اللحظية</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
              <ReadingCard icon={Thermometer} label="حرارة الرديتر" value={lr.coolant_temp}   unit="°C"  warn={90}  critical={100} />
              <ReadingCard icon={Thermometer} label="حرارة الزيت"   value={lr.oil_temp}       unit="°C"  warn={120} critical={130} />
              <ReadingCard icon={Gauge}       label="ضغط الزيت"     value={lr.oil_pressure}   unit="بار" warn={2.0} critical={1.5}  inversed />
              <ReadingCard icon={Activity}    label="اهتزاز RMS"    value={lr.vibration_rms}  unit="g"   warn={3.0} critical={5.0} />
              <ReadingCard icon={Fuel}        label="مستوى الوقود"  value={lr.fuel_level_pct} unit="%"   warn={20}  critical={10}   inversed />
              <ReadingCard icon={Zap}         label="التيار"         value={lr.current_amp}    unit="A"   warn={100} critical={120} />
            </div>
          </div>
        </div>
      )}

      {activeTab === "charts" && (
        <div className="animate-fade-in" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <LiveSensorChart data={readings} sensor="coolant_temp"    height={220} />
          <LiveSensorChart data={readings} sensor="oil_pressure"    height={220} />
          <LiveSensorChart data={readings} sensor="fuel_level_pct"  height={220} />
          <LiveSensorChart data={readings} sensor="current_amp"     height={220} />
        </div>
      )}

      {activeTab === "info" && (
        <div className="card animate-fade-in" style={{ maxWidth: 600 }}>
          <h2 style={{ fontWeight: 700, marginBottom: "1.25rem", color: "var(--text-primary)" }}>معلومات المولد</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {[
              { label: "الاسم",             val: status?.name },
              { label: "الموقع",            val: status?.location },
              { label: "الطراز",            val: status?.model },
              { label: "القدرة",            val: status?.capacity_kva ? `${status.capacity_kva} KVA` : "—" },
              { label: "تاريخ التركيب",     val: status?.install_date ? new Date(status.install_date).toLocaleDateString("ar-SA") : "—" },
              { label: "ساعات التشغيل",     val: lr.running_hours ? `${Number(lr.running_hours).toFixed(0)} ساعة` : "—" },
            ].map(({ label, val }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border-subtle)" }}>
                <span style={{ fontSize: "0.8125rem", color: "var(--text-muted)", fontWeight: 600 }}>{label}</span>
                <span style={{ fontSize: "0.875rem", color: "var(--text-primary)", fontWeight: 700 }}>{val || "—"}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
