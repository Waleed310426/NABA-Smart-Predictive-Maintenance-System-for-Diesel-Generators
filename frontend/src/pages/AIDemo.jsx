import { useState, useEffect, useRef } from "react"
import {
  BrainCircuit, Zap, AlertTriangle, CheckCircle2, XCircle,
  Wrench, Package, Clock, Cpu, FlaskConical, Loader2, Info, TrendingUp, Activity, RefreshCw
} from "lucide-react"
import api, { generatorsAPI, workOrdersAPI } from "../services/api"

// ═══ السيناريوهات المحددة مسبقاً (تشغيل عادي / تحذيرات / حرج / خطأ تحقق) ═══
const SCENARIOS = {
  normal: {
    label: "🟢 تشغيل طبيعي",
    color: "var(--status-normal)",
    values: {
      coolant_temp: 82, oil_pressure: 4.0, fuel_level_pct: 72,
      vibration_rms: 1.0, rpm: 1500, load_pct: 65,
      current_amp: 250, voltage_v: 230, frequency_hz: 50.0,
      oil_temp: 78, running_hours: 1200,
    },
  },
  overheating: {
    label: "🟠 ارتفاع حرارة وحمل",
    color: "var(--status-warning)",
    values: {
      coolant_temp: 106, oil_pressure: 2.3, fuel_level_pct: 52,
      vibration_rms: 2.4, rpm: 1540, load_pct: 96,
      current_amp: 465, voltage_v: 218, frequency_hz: 49.6,
      oil_temp: 105, running_hours: 3500,
    },
  },
  low_oil: {
    label: "🟠 هبوط ضغط زيت",
    color: "var(--status-watch)",
    values: {
      coolant_temp: 89, oil_pressure: 1.4, fuel_level_pct: 58,
      vibration_rms: 2.9, rpm: 1480, load_pct: 68,
      current_amp: 260, voltage_v: 225, frequency_hz: 49.9,
      oil_temp: 96, running_hours: 2900,
    },
  },
  critical: {
    label: "🔴 حالة حرجة",
    color: "var(--status-danger)",
    values: {
      coolant_temp: 115, oil_pressure: 1.0, fuel_level_pct: 15,
      vibration_rms: 4.3, rpm: 1420, load_pct: 98,
      current_amp: 495, voltage_v: 207, frequency_hz: 48.9,
      oil_temp: 118, running_hours: 7200,
    },
  },
  invalid: {
    label: "⚠️ خطأ تحقق",
    color: "#6B7280",
    values: {
      coolant_temp: 245, oil_pressure: -1.5, fuel_level_pct: 120,
      vibration_rms: 1.0, rpm: 1500, load_pct: 140,
      current_amp: 250, voltage_v: 230, frequency_hz: 50.0,
      oil_temp: 80, running_hours: 1200,
    },
  },
}

// ═══ مجموعات حقول الإدخال مع تلميحات النطاق الطبيعي ═══
const INPUT_GROUPS = [
  {
    label: "الحساسات الخمسة الرئيسية للمراقبة التنبؤية",
    accent: "var(--ai-accent)",
    fields: [
      { key: "coolant_temp",   label: "حرارة المبرد",  unit: "°C",   min: 0,   max: 180,  step: 0.5, normalHint: "النطاق الطبيعي: 75 – 90 °C" },
      { key: "oil_pressure",   label: "ضغط الزيت",     unit: "bar",  min: 0,   max: 10,   step: 0.1, normalHint: "النطاق الطبيعي: 3.5 – 4.5 bar" },
      { key: "fuel_level_pct", label: "مستوى الوقود",  unit: "%",    min: 0,   max: 100,  step: 1,   normalHint: "النطاق الطبيعي: 40 – 100 %" },
      { key: "rpm",            label: "سرعة الدوران",  unit: "RPM",  min: 0,   max: 3000, step: 10,  normalHint: "النطاق الطبيعي: 1480 – 1520 RPM" },
      { key: "load_pct",       label: "نسبة الحمل",    unit: "%",    min: 0,   max: 120,  step: 1,   normalHint: "النطاق الطبيعي: 50 – 85 % (حرج > 92%)" },
    ],
  },
  {
    label: "القراءات الكهربائية والميكانيكية المساندة",
    accent: "var(--primary-action)",
    fields: [
      { key: "vibration_rms", label: "الاهتزاز RMS",  unit: "mm/s", min: 0,   max: 20,     step: 0.1, normalHint: "الطبيعي: 0.4 – 1.8 mm/s" },
      { key: "current_amp",   label: "شدة التيار",    unit: "A",    min: 0,   max: 1000,   step: 5,   normalHint: "الطبيعي: 180 – 360 A" },
      { key: "voltage_v",     label: "الجهد الكهربي",  unit: "V",    min: 100, max: 500,    step: 1,   normalHint: "الطبيعي: 220 – 240 V" },
      { key: "oil_temp",      label: "حرارة الزيت",    unit: "°C",   min: 0,   max: 180,    step: 0.5, normalHint: "الطبيعي: 70 – 95 °C" },
      { key: "frequency_hz",  label: "التردد",         unit: "Hz",   min: 40,  max: 65,     step: 0.1, normalHint: "الطبيعي: 49.7 – 50.3 Hz" },
      { key: "running_hours", label: "ساعات التشغيل",  unit: "h",    min: 0,   max: 100000, step: 10,  normalHint: "صيانة دورية كل 500 ساعة" },
    ],
  },
]

const RISK_STYLES = {
  safe:     { bg: "rgba(22,163,74,0.08)",  border: "#16A34A", text: "#15803D", badge: "badge-normal" },
  warning:  { bg: "rgba(234,88,12,0.08)",  border: "#EA580C", text: "#C2410C", badge: "badge-warning" },
  critical: { bg: "rgba(220,38,38,0.08)",  border: "#DC2626", text: "#B91C1C", badge: "badge-danger" },
}

export default function AIDemo() {
  const [inputs, setInputs]                 = useState({ ...SCENARIOS.normal.values })
  const [generators, setGenerators]         = useState([])
  const [selectedGenId, setSelectedGenId]   = useState("")
  const [result, setResult]                 = useState(null)
  const [loading, setLoading]               = useState(false)
  const [loadingSeconds, setLoadingSeconds] = useState(0)
  const [errors, setErrors]                 = useState({})
  const [woCreating, setWoCreating]         = useState(false)
  const [woCreated, setWoCreated]           = useState(null)
  const [activeScenario, setActiveScenario] = useState("normal")
  const [modelInfo, setModelInfo]           = useState(null)
  const resultRef = useRef(null)

  useEffect(() => {
    api.get("/predictions/model-status").then(r => setModelInfo(r.data)).catch(() => {})
    generatorsAPI.getAll().then(r => {
      const list = r.data || []
      setGenerators(list)
      if (list.length > 0) setSelectedGenId(list[0].generator_id || list[0].id)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!loading) {
      setLoadingSeconds(0)
      return
    }
    const timer = setInterval(() => setLoadingSeconds(s => s + 1), 1000)
    return () => clearInterval(timer)
  }, [loading])

  const validate = (vals = inputs) => {
    const errs = {}
    for (const group of INPUT_GROUPS) {
      for (const f of group.fields) {
        const raw = vals[f.key]
        const v = parseFloat(raw)
        if (raw === "" || raw === null || isNaN(v)) {
          errs[f.key] = "القيمة مطلوبة"
        } else if (v < f.min) {
          errs[f.key] = `أقل من الحد المسموح (${f.min} ${f.unit})`
        } else if (v > f.max) {
          errs[f.key] = `تجاوز الحد الأقصى (${f.max} ${f.unit})`
        }
      }
    }
    return errs
  }

  const handleScenario = (key) => {
    const nextVals = { ...SCENARIOS[key].values }
    setActiveScenario(key)
    setInputs(nextVals)
    setResult(null)
    setWoCreated(null)
    if (key === "invalid") {
      setErrors(validate(nextVals))
    } else {
      setErrors({})
    }
  }

  const handleAnalyze = async () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      setResult(null)
      return
    }
    setErrors({})
    setLoading(true)
    setWoCreated(null)
    try {
      const payload = { generator_id: selectedGenId || undefined }
      for (const k in inputs) payload[k] = parseFloat(inputs[k])
      const { data } = await api.post("/predictions/analyze", payload)
      setResult(data)
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100)
    } catch (e) {
      const detail = e.response?.data?.detail
      const isTimeout = e.code === "ECONNABORTED" || !e.response
      setResult({
        error: isTimeout
          ? "انتهت مهلة الانتظار أثناء استيقاظ خادم نَبَأ السحابي على Render — يرجى إعادة المحاولة الآن."
          : (Array.isArray(detail) ? "خطأ تحقق في قيم الحساسات المُرسلة" : (detail || "خطأ في الاتصال بالخادم")),
        retryable: true,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateWorkOrder = async () => {
    if (!result || result.risk_class === 0) return
    setWoCreating(true)
    try {
      const gen = generators.find(g => (g.generator_id || g.id) === selectedGenId)
      const { data } = await workOrdersAPI.create({
        title: `صيانة تنبؤية عاجلة — ${result.risk_label_ar}`,
        description: `التشخيص الذكي: ${result.predicted_cause}\nالإجراء الموصى به: ${result.recommended_action}`,
        generator_id: selectedGenId || undefined,
        generator_name: gen?.name || undefined,
        priority: result.risk_class === 2 ? "critical" : "high",
        order_type: "corrective",
        estimated_hours: result.risk_class === 2 ? 6 : 3,
        spare_part_code: result.spare_part?.code || undefined,
        spare_part_name: result.spare_part?.name_ar || undefined,
        deduct_quantity: 1,
      })
      setWoCreated(data)
      if (data.deducted_part && result.spare_part) {
        setResult(prev => prev ? ({
          ...prev,
          spare_part: {
            ...prev.spare_part,
            stock_quantity: data.deducted_part.remaining_quantity,
            stock_status: data.deducted_part.out_of_stock ? "out_of_stock" : (data.deducted_part.low_stock ? "low" : "available"),
          },
        }) : prev)
      }
    } catch (e) {
      setWoCreated({ error: e.response?.data?.detail || "تعذّر إنشاء أمر العمل — تحقق من تسجيل الدخول والخادم" })
    } finally {
      setWoCreating(false)
    }
  }

  const riskStyle = result && !result.error
    ? (RISK_STYLES[result.risk_severity] || RISK_STYLES.safe)
    : null

  const isML = modelInfo && modelInfo.active_model !== "rule_based"

  return (
    <div dir="rtl">
      {/* ── Header ── */}
      <div className="page-header" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
          <div style={{
            width: 48, height: 48, borderRadius: "var(--radius-md)",
            background: "linear-gradient(135deg, var(--primary), var(--ai-accent))",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "var(--ai-glow)",
          }}>
            <FlaskConical size={24} color="#fff" />
          </div>
          <div>
            <h1 className="page-title" style={{ margin: 0 }}>مختبر التشخيص الذكي والمحاكاة الحية</h1>
            <p className="page-subtitle" style={{ margin: 0 }}>
              أدخل قراءات الحساسات الخمسة مباشرة لتشغيل نموذج الذكاء الاصطناعي وإصدار أمر العمل مع خصم المخزون
            </p>
          </div>
        </div>

        {/* حالة النموذج */}
        {modelInfo && (
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            padding: "0.5rem 0.9rem", borderRadius: 99,
            background: isML ? "var(--ai-bg)" : "rgba(245,158,11,0.12)",
            border: `1px solid ${isML ? "var(--ai-border)" : "rgba(245,158,11,0.3)"}`,
            color: isML ? "var(--ai-text)" : "#B45309",
            fontSize: "0.8rem", fontWeight: 700,
          }}>
            <Cpu size={15} />
            {isML
              ? `${modelInfo.active_model === "xgboost" ? "XGBoost" : "Random Forest"} نشط · الدقة ${((modelInfo.test_accuracy || modelInfo.f1_score || 0) * 100).toFixed(1)}%`
              : "وضع القواعد الاحتياطي (Rule-Based)"}
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: "1.25rem", alignItems: "start" }}>

        {/* ═══ اللوحة اليسرى: الإدخال والسيناريوهات ═══ */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

          {/* السيناريوهات الجاهزة */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Zap size={17} style={{ color: "var(--ai-accent)" }} />
                <span style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--text-primary)" }}>
                  سيناريوهات الاختبار السريع
                </span>
              </div>
              {generators.length > 0 && (
                <select
                  className="select"
                  style={{ width: "auto", minWidth: 190, padding: "0.35rem 0.75rem", fontSize: "0.8rem" }}
                  value={selectedGenId}
                  onChange={(e) => setSelectedGenId(e.target.value)}
                >
                  {generators.map((g) => (
                    <option key={g.generator_id || g.id} value={g.generator_id || g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))", gap: "0.5rem" }}>
              {Object.entries(SCENARIOS).map(([key, s]) => {
                const isActive = activeScenario === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleScenario(key)}
                    style={{
                      padding: "0.6rem 0.75rem",
                      borderRadius: "var(--radius-sm)",
                      cursor: "pointer",
                      fontWeight: 700,
                      fontSize: "0.8rem",
                      border: `2px solid ${isActive ? s.color : "var(--border-subtle)"}`,
                      background: isActive ? "var(--bg-secondary)" : "var(--bg-card)",
                      color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                      transition: "var(--transition-fast)",
                    }}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>

            {Object.keys(errors).length > 0 && (
              <div style={{
                marginTop: "0.75rem", padding: "0.65rem 0.875rem", borderRadius: "var(--radius-sm)",
                background: "rgba(220,38,38,0.08)", border: "1px solid rgba(220,38,38,0.3)",
                color: "var(--status-danger)", fontSize: "0.8rem", fontWeight: 600,
                display: "flex", alignItems: "center", gap: "0.5rem",
              }}>
                <AlertTriangle size={16} />
                تم رصد {Object.keys(errors).length} قيم خارج النطاق الفيزيائي المسموح — يرجى التصحيح قبل التحليل.
              </div>
            )}
          </div>

          {/* حقول الحساسات مع تلميحات النطاق الطبيعي */}
          {INPUT_GROUPS.map((group) => (
            <div key={group.label} className="card">
              <div style={{
                fontWeight: 700, fontSize: "0.88rem", color: "var(--text-primary)",
                marginBottom: "0.875rem", paddingBottom: "0.5rem",
                borderBottom: "1px solid var(--border-subtle)",
                display: "flex", alignItems: "center", gap: "0.5rem",
              }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: group.accent }} />
                {group.label}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(185px, 1fr))", gap: "0.85rem" }}>
                {group.fields.map((f) => {
                  const hasErr = !!errors[f.key]
                  return (
                    <div key={f.key}>
                      <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "0.25rem" }}>
                        <span>{f.label}</span>
                        <span style={{ color: "var(--text-light)", fontSize: "0.68rem" }}>{f.min}–{f.max}</span>
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type="number"
                          step={f.step}
                          value={inputs[f.key] ?? ""}
                          onChange={(e) => {
                            const next = { ...inputs, [f.key]: e.target.value }
                            setInputs(next)
                            setErrors(prev => {
                              const cp = { ...prev }
                              delete cp[f.key]
                              return cp
                            })
                          }}
                          className="input"
                          style={{
                            paddingLeft: "2.8rem",
                            fontFamily: "'JetBrains Mono', monospace",
                            direction: "ltr",
                            textAlign: "right",
                            borderColor: hasErr ? "var(--status-danger)" : undefined,
                            background: hasErr ? "rgba(220,38,38,0.04)" : undefined,
                          }}
                        />
                        <span style={{
                          position: "absolute", left: "0.65rem", top: "50%", transform: "translateY(-50%)",
                          color: "var(--text-muted)", fontSize: "0.72rem", fontWeight: 700,
                        }}>
                          {f.unit}
                        </span>
                      </div>
                      {hasErr ? (
                        <p style={{ color: "var(--status-danger)", fontSize: "0.71rem", marginTop: "0.2rem", fontWeight: 700 }}>
                          {errors[f.key]}
                        </p>
                      ) : (
                        <p style={{ color: "var(--text-muted)", fontSize: "0.69rem", marginTop: "0.2rem" }}>
                          {f.normalHint}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          {/* زر التشغيل */}
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="btn btn-primary"
            style={{
              width: "100%", padding: "0.95rem 1.25rem", fontSize: "1rem", fontWeight: 800,
              background: "linear-gradient(135deg, var(--primary), var(--primary-action))",
              boxShadow: "var(--shadow-md)",
            }}
          >
            {loading
              ? <><Loader2 size={20} className="animate-spin" /> {loadingSeconds >= 3 ? `جارٍ إيقاظ خادم Render وتحليل القراءات (${loadingSeconds}ث)...` : "جارٍ التحليل بالذكاء الاصطناعي..."}</>
              : <><BrainCircuit size={20} /> تشغيل التحليل والتنبؤ الفوري</>}
          </button>
        </div>

        {/* ═══ اللوحة اليمنى: النتيجة والتشخيص ═══ */}
        <div ref={resultRef} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {!result && !loading && (
            <div className="card" style={{ padding: "3.5rem 1.5rem", textAlign: "center", borderStyle: "dashed" }}>
              <BrainCircuit size={52} style={{ color: "var(--ai-accent)", opacity: 0.45, margin: "0 auto 1rem" }} />
              <h3 style={{ fontSize: "1rem", color: "var(--text-primary)", marginBottom: "0.4rem" }}>
                جاهز للتحليل التنبؤي
              </h3>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                اختر سيناريو جاهز أو عدّل القراءات الخمسة ثم اضغط «تشغيل التحليل والتنبؤ الفوري»
              </p>
            </div>
          )}

          {loading && (
            <div className="card ai-card" style={{ padding: "3.5rem 1.5rem", textAlign: "center" }}>
              <Loader2 size={44} className="animate-spin" style={{ color: "var(--ai-accent)", margin: "0 auto 1rem" }} />
              <p style={{ fontWeight: 800, color: "var(--ai-text)", marginBottom: "0.4rem" }}>
                {loadingSeconds >= 3
                  ? "جارٍ إيقاظ خادم نَبَأ السحابي على Render..."
                  : "نموذج الذكاء الاصطناعي يحلّل قراءات الحساسات..."}
              </p>
              <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                {loadingSeconds >= 3
                  ? `الوقت المنقضي: ${loadingSeconds} ثانية — في الخطة السحابية المجانية قد يستغرق الطلب الأول حتى 30 ثانية ثم تصبح الاستجابة فورية.`
                  : "يتم تطبيق قواعد العتبات ونموذج XGBoost / Random Forest خلال أقل من 3 ثوانٍ."}
              </p>
            </div>
          )}

          {result?.error && (
            <div className="card" style={{ background: "rgba(220,38,38,0.06)", borderColor: "var(--status-danger)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--status-danger)", fontWeight: 700 }}>
                  <XCircle size={20} />
                  <span>{result.error}</span>
                </div>
                {result.retryable && (
                  <button type="button" onClick={handleAnalyze} className="btn btn-primary btn-sm">
                    <RefreshCw size={14} /> إعادة المحاولة (Retry)
                  </button>
                )}
              </div>
            </div>
          )}

          {result && !result.error && riskStyle && (
            <>
              {/* تنبيه البديل الفوري (Fail-Safe Banner) عند تأخر أو فشل نموذج ML */}
              {result.fallback_triggered && (
                <div className="card" style={{
                  background: "rgba(245,158,11,0.10)", borderColor: "#F59E0B", borderWidth: 2,
                  display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", color: "#B45309", fontSize: "0.83rem", fontWeight: 700 }}>
                    <AlertTriangle size={18} style={{ flexShrink: 0 }} />
                    <span>{result.fallback_reason || "تم التبديل الفوري إلى قواعد العتبات الثابتة (Fail-Safe)"}</span>
                  </div>
                  {result.retry_available && (
                    <button type="button" onClick={handleAnalyze} className="btn btn-secondary btn-sm">
                      <RefreshCw size={14} /> إعادة محاولة AI
                    </button>
                  )}
                </div>
              )}

              {/* بطاقة التقييم الرئيسية */}
              <div className="card" style={{ background: riskStyle.bg, borderColor: riskStyle.border, borderWidth: 2 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                      <span className={`badge ${riskStyle.badge}`}>
                        {result.risk_label_en}
                      </span>
                      {result.disambiguation_applied && (
                        <span className="badge badge-watch">تمييز الحمل الحراري (&gt;92%)</span>
                      )}
                    </div>
                    <h2 style={{ fontSize: "1.45rem", fontWeight: 800, color: riskStyle.text, margin: "0.25rem 0" }}>
                      {result.risk_label_ar}
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                      احتمال الخطر: <strong>{result.failure_risk_pct}%</strong> · ثقة النموذج: <strong>{result.confidence_pct}%</strong>
                    </p>
                  </div>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: "2.2rem", fontWeight: 900, fontFamily: "'JetBrains Mono', monospace", color: riskStyle.text, lineHeight: 1 }}>
                      {result.health_score}%
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>مؤشر الصحة</div>
                  </div>
                </div>

                <div style={{ marginTop: "1rem", height: 8, borderRadius: 99, background: "rgba(0,0,0,0.08)", overflow: "hidden" }}>
                  <div style={{
                    width: `${result.health_score}%`, height: "100%",
                    background: riskStyle.border, borderRadius: 99, transition: "width 0.6s ease",
                  }} />
                </div>
              </div>

              {/* التشخيص العربي + زر إصدار أمر العمل البارز مباشرة بعد التشخيص */}
              <div className="card" style={{ borderColor: result.risk_class > 0 ? riskStyle.border : "var(--border-subtle)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.65rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  <Info size={16} style={{ color: "var(--ai-accent)" }} />
                  <span>التشخيص العربي والسبب الجذري</span>
                </div>
                <p style={{ fontSize: "0.98rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "0.75rem" }}>
                  {result.predicted_cause}
                </p>
                <div className="recommendation-card" style={{ marginBottom: result.risk_class > 0 ? "0.9rem" : 0 }}>
                  <div className="recommendation-header">
                    <BrainCircuit size={15} />
                    الإجراء الهندسي الموصى به
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.65 }}>
                    {result.recommended_action}
                  </p>
                </div>

                {/* زر إصدار أمر العمل بارز ومباشر بعد التشخيص العربي */}
                {result.risk_class > 0 && (
                  !woCreated ? (
                    <button
                      type="button"
                      onClick={handleCreateWorkOrder}
                      disabled={woCreating}
                      className="btn"
                      style={{
                        width: "100%", padding: "0.95rem 1.25rem", fontSize: "0.98rem", fontWeight: 800,
                        background: "linear-gradient(135deg, #D97706, #B45309)",
                        color: "#fff", border: "none",
                        boxShadow: "0 6px 18px rgba(217,119,6,0.32)",
                      }}
                    >
                      {woCreating
                        ? <><Loader2 size={18} className="animate-spin" /> جارٍ إصدار أمر العمل وخصم المخزون...</>
                        : <><Wrench size={18} /> إصدار أمر العمل الآن (مع خصم قطعة الغيار تلقائياً)</>}
                    </button>
                  ) : woCreated.error ? (
                    <div style={{ padding: "0.75rem", borderRadius: "var(--radius-sm)", background: "rgba(220,38,38,0.08)", border: "1px solid var(--status-danger)", color: "var(--status-danger)", fontSize: "0.85rem", fontWeight: 700 }}>
                      {woCreated.error}
                    </div>
                  ) : (
                    <div style={{ padding: "0.875rem", borderRadius: "var(--radius-md)", background: "rgba(22,163,74,0.09)", border: "2px solid var(--status-normal)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", color: "#15803D", fontWeight: 800, marginBottom: "0.3rem" }}>
                        <CheckCircle2 size={19} />
                        <span>تم إصدار أمر العمل وتحديث المخزون بنجاح</span>
                      </div>
                      <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", margin: 0 }}>
                        أمر العمل: <strong>{woCreated.work_order?.title}</strong>
                      </p>
                      {woCreated.deducted_part && (
                        <p style={{ fontSize: "0.8rem", color: "#15803D", marginTop: "0.35rem", fontWeight: 700 }}>
                          📦 خصم مخزون تلقائي: تم خصم ({woCreated.deducted_part.deducted_qty}) من «{woCreated.deducted_part.name}» — الرصيد المتبقي:{" "}
                          <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>{woCreated.deducted_part.remaining_quantity}</span>
                        </p>
                      )}
                    </div>
                  )
                )}
              </div>

              {/* قطعة الغيار المقترحة + تنبيه بصري واضح عند النقص أو النفاد */}
              {result.spare_part && (
                <div className="card" style={{
                  borderColor: result.spare_part.stock_status === "out_of_stock"
                    ? "var(--status-danger)"
                    : result.spare_part.stock_status === "low"
                    ? "var(--status-watch)"
                    : "rgba(22,119,255,0.25)",
                  background: result.spare_part.stock_status === "out_of_stock"
                    ? "rgba(220,38,38,0.04)"
                    : result.spare_part.stock_status === "low"
                    ? "rgba(245,158,11,0.05)"
                    : "rgba(22,119,255,0.03)",
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                      <Package size={20} style={{ color: "var(--primary-action)" }} />
                      <div>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600 }}>قطعة الغيار المطلوبة للخصم التلقائي</div>
                        <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--text-primary)" }}>{result.spare_part.name_ar}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{result.spare_part.name_en}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.3rem" }}>
                      <span className="badge badge-stable" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        {result.spare_part.code}
                      </span>
                      {result.spare_part.stock_quantity !== null && result.spare_part.stock_quantity !== undefined && (
                        <span className={`badge ${
                          result.spare_part.stock_status === "out_of_stock" ? "badge-danger" :
                          result.spare_part.stock_status === "low" ? "badge-watch" : "badge-normal"
                        }`}>
                          {result.spare_part.stock_status === "out_of_stock"
                            ? "نفدت من المخزون (0)"
                            : result.spare_part.stock_status === "low"
                            ? `مخزون منخفض (${result.spare_part.stock_quantity})`
                            : `متوفرة (${result.spare_part.stock_quantity})`}
                        </span>
                      )}
                    </div>
                  </div>

                  {(result.spare_part.stock_status === "out_of_stock" || result.spare_part.stock_status === "low") && (
                    <div style={{
                      marginTop: "0.7rem", padding: "0.55rem 0.75rem", borderRadius: "var(--radius-sm)",
                      background: result.spare_part.stock_status === "out_of_stock" ? "rgba(220,38,38,0.10)" : "rgba(245,158,11,0.12)",
                      color: result.spare_part.stock_status === "out_of_stock" ? "#B91C1C" : "#B45309",
                      fontSize: "0.78rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.45rem",
                    }}>
                      <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                      <span>
                        {result.spare_part.stock_status === "out_of_stock"
                          ? "تنبيه مخزون حرج: قطعة الغيار المطلوبة نافدة (0 قطعة) — يلزم طلب توريد فوري قبل تنفيذ الصيانة."
                          : `تنبيه مخزون منخفض: المتبقي ${result.spare_part.stock_quantity} فقط (الحد الأدنى: ${result.spare_part.min_quantity}) — يرجى إعادة التزويد.`}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* مؤشرات الأداء السريعة */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
                <div className="card" style={{ textAlign: "center", padding: "0.875rem" }}>
                  <TrendingUp size={17} style={{ color: "var(--status-normal)", margin: "0 auto 0.3rem" }} />
                  <div style={{ fontWeight: 800, fontSize: "1.1rem", fontFamily: "'JetBrains Mono', monospace" }}>{result.confidence_pct}%</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>ثقة التنبؤ</div>
                </div>
                <div className="card" style={{ textAlign: "center", padding: "0.875rem" }}>
                  <Activity size={17} style={{ color: "var(--status-watch)", margin: "0 auto 0.3rem" }} />
                  <div style={{ fontWeight: 800, fontSize: "1.1rem", fontFamily: "'JetBrains Mono', monospace" }}>{result.wear_index}%</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>مؤشر التآكل</div>
                </div>
                <div className="card" style={{ textAlign: "center", padding: "0.875rem" }}>
                  <Clock size={17} style={{ color: "var(--ai-accent)", margin: "0 auto 0.3rem" }} />
                  <div style={{ fontWeight: 800, fontSize: "1.1rem", fontFamily: "'JetBrains Mono', monospace" }}>{result.response_time_ms} ms</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>زمن الاستجابة</div>
                </div>
              </div>

              {/* بطاقة المحرك المستخدم */}
              <div className="card" style={{ padding: "0.75rem 1rem", display: "flex", alignItems: "center", gap: "0.65rem" }}>
                <Cpu size={18} style={{ color: result.is_ai_model ? "var(--ai-accent)" : "var(--status-watch)" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-primary)" }}>
                    {result.is_ai_model
                      ? `محرك الذكاء الاصطناعي (${result.model_type === "xgboost" ? "XGBoost" : "Random Forest"}) نشط`
                      : "محرك القواعد الاحتياطي (Rule-Based Fail-Safe) نشط"}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                    الإصدار: {result.model_version}
                    {result.model_accuracy_pct ? ` · دقة الاختبار: ${result.model_accuracy_pct}%` : ""}
                  </div>
                </div>
              </div>

              {result.risk_class === 0 && (
                <div className="card" style={{ background: "rgba(22,163,74,0.07)", borderColor: "var(--status-normal)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", color: "#15803D", fontWeight: 700 }}>
                  <CheckCircle2 size={18} />
                  <span>المولد في حالة ممتازة — لا يلزم إصدار أمر عمل</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
