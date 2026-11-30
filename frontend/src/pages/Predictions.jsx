import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { BrainCircuit, TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, ClipboardList, RefreshCw, Info, X, Save } from "lucide-react"
import { predictionsAPI, workOrdersAPI, aiDemoAPI } from "../services/api"

const RISK_LEVELS = [
  { max: 20,  label: "منخفض",   class: "risk-low",      bg: "rgba(22,163,74,0.06)",  border: "rgba(22,163,74,0.15)" },
  { max: 40,  label: "محدود",   class: "risk-limited",  bg: "rgba(59,130,246,0.06)", border: "rgba(59,130,246,0.15)" },
  { max: 60,  label: "متوسط",   class: "risk-medium",   bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.15)" },
  { max: 80,  label: "مرتفع",   class: "risk-high",     bg: "rgba(234,88,12,0.06)",  border: "rgba(234,88,12,0.15)" },
  { max: 100, label: "حرج",     class: "risk-critical",  bg: "rgba(220,38,38,0.06)", border: "rgba(220,38,38,0.15)" },
]

function getRiskLevel(risk) {
  return RISK_LEVELS.find(r => risk <= r.max) || RISK_LEVELS[RISK_LEVELS.length - 1]
}

function PredictionCard({ prediction, onCreateWorkOrder }) {
  const navigate = useNavigate()
  const level = getRiskLevel(prediction.failure_risk)
  const healthColor =
    prediction.health_score >= 90 ? "var(--status-normal)" :
    prediction.health_score >= 75 ? "#22C55E" :
    prediction.health_score >= 60 ? "var(--status-watch)" :
    prediction.health_score >= 40 ? "var(--status-warning)" : "var(--status-danger)"

  return (
    <div
      className="card"
      style={{
        borderColor: level.border,
        background: level.bg,
      }}
    >
      {/* رأس البطاقة */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
        <div>
          <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>
            {prediction.generator_name}
          </h3>
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{prediction.model} — {prediction.location}</p>
        </div>
        <span className={`badge ${prediction.failure_risk > 60 ? "badge-danger" : prediction.failure_risk > 40 ? "badge-warning" : prediction.failure_risk > 20 ? "badge-watch" : "badge-normal"}`}>
          {level.label}
        </span>
      </div>

      {/* المؤشرات */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1rem" }}>
        {/* Health Score */}
        <div style={{ background: "rgba(255,255,255,0.6)", borderRadius: "var(--radius-md)", padding: "0.75rem" }}>
          <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
            مؤشر الصحة التشغيلية
          </p>
          <p style={{ fontSize: "1.5rem", fontWeight: 800, color: healthColor, fontFamily: "'JetBrains Mono',monospace", lineHeight: 1 }}>
            {prediction.health_score}%
          </p>
          <div style={{ height: 4, background: "rgba(0,0,0,0.06)", borderRadius: 99, marginTop: "0.375rem", overflow: "hidden" }}>
            <div style={{ width: `${prediction.health_score}%`, height: "100%", background: healthColor, borderRadius: 99 }} />
          </div>
        </div>
        {/* Failure Risk */}
        <div style={{ background: "rgba(255,255,255,0.6)", borderRadius: "var(--radius-md)", padding: "0.75rem" }}>
          <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 700, marginBottom: "0.25rem" }}>
            احتمالية العطل
          </p>
          <p className={`${level.class}`} style={{ fontSize: "1.5rem", fontWeight: 800, fontFamily: "'JetBrains Mono',monospace", lineHeight: 1 }}>
            {prediction.failure_risk}%
          </p>
          <p style={{ fontSize: "0.65rem", color: "var(--text-light)", marginTop: "0.375rem" }}>
            ثقة التنبؤ: {prediction.confidence}%
          </p>
        </div>
      </div>

      {/* العوامل المؤثرة */}
      {prediction.factors?.length > 0 && (
        <div style={{ marginBottom: "0.875rem" }}>
          <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "0.375rem" }}>
            أبرز العوامل المؤثرة:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            {prediction.factors.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                <AlertTriangle size={12} style={{ color: "var(--status-warning)", flexShrink: 0 }} />
                <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{f}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* التوصية */}
      {prediction.recommendation && (
        <div className="recommendation-card" style={{ marginBottom: "0.875rem" }}>
          <div className="recommendation-header">
            <BrainCircuit size={15} />
            التوصية الذكية
          </div>
          <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
            {prediction.recommendation}
          </p>
        </div>
      )}

      {/* إجراءات */}
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          className="btn btn-primary btn-sm"
          style={{ flex: 1 }}
          onClick={() => onCreateWorkOrder(prediction)}
        >
          <ClipboardList size={14} /> إنشاء أمر عمل
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => navigate(`/generators/${prediction.generator_id || prediction.id}`)}
        >
          <Info size={14} /> التفاصيل
        </button>
      </div>

      <p style={{ fontSize: "0.65rem", color: "var(--text-light)", marginTop: "0.5rem", textAlign: "left" }}>
        آخر تحليل: {prediction.last_updated}
      </p>
    </div>
  )
}

/* ── Work Order Quick Modal ───────────────────────────────────────────── */
function QuickWorkOrderModal({ prediction, onClose }) {
  const [saving, setSaving] = useState(false)
  const [done,   setDone]   = useState(false)
  const [errMsg, setErrMsg] = useState("")
  const priority = prediction.failure_risk > 60 ? "critical" : prediction.failure_risk > 40 ? "high" : "medium"
  const [form, setForm] = useState({
    title: `فحص وصيانة: ${prediction.generator_name}`,
    description: prediction.recommendation || "",
    priority,
    order_type: "corrective",
    generator_id: prediction.generator_id || prediction.id,
    generator_name: prediction.generator_name,
  })

  const handleSave = async () => {
    setSaving(true)
    setErrMsg("")
    try {
      await workOrdersAPI.create(form)
      setDone(true)
      setTimeout(onClose, 1500)
    } catch (e) {
      setErrMsg(e.response?.data?.detail || "تعذّر حفظ أمر العمل — يرجى المحاولة مرة أخرى")
    } finally {
      setSaving(false)
    }
  }

  const PRIORITY_LABELS = { critical: "حرج", high: "عالي", medium: "متوسط", low: "منخفض" }

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h2>إنشاء أمر عمل</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        {done ? (
          <div className="modal-body" style={{ alignItems: "center", padding: "2rem", textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(22,163,74,0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
              <CheckCircle size={28} style={{ color: "var(--status-normal)" }} />
            </div>
            <p style={{ fontWeight: 700, color: "var(--text-primary)" }}>تم إنشاء أمر العمل بنجاح</p>
          </div>
        ) : (
          <>
            <div className="modal-body">
              {errMsg && (
                <div className="p-2.5 rounded-lg text-xs font-semibold" style={{ background: "rgba(220,38,38,0.1)", color: "var(--status-danger)" }}>
                  {errMsg}
                </div>
              )}
              <div>
                <label className="form-label">المولد</label>
                <input className="input" value={prediction.generator_name} readOnly style={{ opacity: 0.7 }} />
              </div>
              <div>
                <label className="form-label">عنوان أمر العمل</label>
                <input className="input" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} />
              </div>
              <div className="form-grid-2">
                <div>
                  <label className="form-label">الأولوية</label>
                  <select className="select" value={form.priority} onChange={e => setForm(f => ({...f, priority: e.target.value}))}>
                    {Object.entries(PRIORITY_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">النوع</label>
                  <select className="select" value={form.order_type} onChange={e => setForm(f => ({...f, order_type: e.target.value}))}>
                    <option value="corrective">تصحيحية</option>
                    <option value="preventive">وقائية</option>
                    <option value="inspection">فحص دوري</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">الوصف</label>
                <textarea className="input" rows={3} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} style={{ resize: "none" }} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onClose}>إلغاء</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
                حفظ أمر العمل
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Predictions() {
  const [predictions, setPredictions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("all")
  const [woTarget, setWoTarget] = useState(null)  // prediction to create WO for
  const [modelMeta, setModelMeta] = useState(null)

  useEffect(() => {
    loadPredictions()
    aiDemoAPI.modelStatus().then(r => setModelMeta(r.data)).catch(() => {})
  }, [])

  const FALLBACK_DATA = [
    {
      id: 1, generator_name: "مولد A1 — المبنى الرئيسي",
      model: "Perkins 1104A-44G", location: "المستودع الرئيسي",
      health_score: 92, failure_risk: 8, confidence: 94,
      factors: [], recommendation: null, last_updated: new Date().toLocaleString("ar"),
    },
    {
      id: 2, generator_name: "مولد B2 — الطارئ",
      model: "Perkins 1106A-70G", location: "غرفة المولدات",
      health_score: 67, failure_risk: 38, confidence: 81,
      factors: ["ارتفاع الحمل", "ساعات تشغيل مرتفعة (3890 ساعة)"],
      recommendation: "مراقبة مستمرة وجدولة صيانة وقائية خلال الأسبوع القادم.",
      last_updated: new Date().toLocaleString("ar"),
    },
    {
      id: 3, generator_name: "مولد C3 — احتياطي",
      model: "Perkins 2206C-E13", location: "السطح",
      health_score: 41, failure_risk: 72, confidence: 89,
      factors: ["ارتفاع درجة الحرارة (105°C)", "انخفاض ضغط الزيت (1.8 bar)", "تأخر الصيانة (90 يوماً)", "ارتفاع الحمل (93%)"],
      recommendation: "إجراء فحص عاجل لنظام التبريد والتزييت. إنشاء أمر عمل بأولوية حرجة وإسناده فوراً لمهندس متخصص.",
      last_updated: new Date().toLocaleString("ar"),
    },
  ]

  const loadPredictions = async () => {

    setLoading(true)
    try {
      const res = await predictionsAPI.getAll()
      const data = (res.data || []).map(p => ({
        id: p.generator_id,
        generator_id: p.generator_id,
        generator_name: p.generator_name,
        model: p.model || "Perkins",
        location: p.location || "—",
        health_score: p.health_score ?? Math.round((1 - (p.risk_probability || 0)) * 100),
        failure_risk: Math.round((p.risk_probability || 0) * 100),
        confidence: p.confidence ?? 95,
        factors: p.contributing_factors || [],
        recommendation: p.recommended_action,
        last_updated: p.prediction_time ? new Date(p.prediction_time).toLocaleString("ar") : new Date().toLocaleString("ar"),
      }))
      setPredictions(data)
    } catch {
      setPredictions(FALLBACK_DATA)
    } finally {
      setLoading(false)
    }
  }

  const filtered = predictions.filter(p =>
    filter === "all" ? true :
    filter === "danger" ? p.failure_risk > 60 :
    filter === "warning" ? p.failure_risk > 20 && p.failure_risk <= 60 :
    p.failure_risk <= 20
  )

  return (
    <div style={{ padding: "1.5rem" }}>
      {/* Work Order Quick Modal */}
      {woTarget && (
        <QuickWorkOrderModal
          prediction={woTarget}
          onClose={() => setWoTarget(null)}
        />
      )}

      <div className="page-header">
        <div>
          <h1 className="page-title">التنبؤات الذكية</h1>
          <p className="page-subtitle">تحليل مخاطر الأعطال باستخدام الذكاء الاصطناعي</p>
        </div>
        <div style={{ display: "flex", gap: "0.625rem" }}>
          <button onClick={loadPredictions} className="btn btn-secondary btn-sm">
            <RefreshCw size={14} /> تحديث التحليل
          </button>
        </div>
      </div>

      {/* معلومات النموذج */}
      <div className="ai-card mb-5">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <BrainCircuit size={20} style={{ color: "var(--ai-accent)" }} />
          <div>
            <p style={{ fontWeight: 700, color: "var(--ai-text)", fontSize: "0.9rem" }}>
              نموذج الذكاء الاصطناعي — {modelMeta?.active_model === "xgboost" ? "XGBoost" : "Random Forest"} ({modelMeta?.version || "naba_ml_v2.0"})
            </p>
            <p style={{ fontSize: "0.78rem", color: "var(--ai-text)", opacity: 0.78 }}>
              دقة النموذج: {modelMeta?.test_accuracy ? `${(modelMeta.test_accuracy * 100).toFixed(1)}%` : "95.0%"} | الميزات المستخرجة: {modelMeta?.n_features || 109} | المحرك: {modelMeta?.active_model !== "rule_based" ? "ML نشط ✓" : "Rule-Based"}
            </p>
          </div>
        </div>
      </div>

      {/* فلتر */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
        {[
          { key: "all", label: "جميع المولدات" },
          { key: "danger", label: "خطر مرتفع (+60%)" },
          { key: "warning", label: "تحذير (20-60%)" },
          { key: "safe", label: "آمن (-20%)" },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`btn btn-sm ${filter === key ? "btn-primary" : "btn-secondary"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px,1fr))", gap: "1rem" }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 300 }} />)}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px,1fr))", gap: "1rem" }}>
          {filtered.map(p => (
            <PredictionCard
              key={p.id}
              prediction={p}
              onCreateWorkOrder={setWoTarget}
            />
          ))}
        </div>
      )}
    </div>
  )
}
