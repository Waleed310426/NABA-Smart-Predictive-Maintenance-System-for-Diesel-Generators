import { useState, useCallback } from "react"
import {
  TrendingUp, DollarSign, BarChart3, AlertTriangle,
  CheckCircle2, Clock, Zap, Building2,
  Calculator, ChevronDown, ChevronUp, Award, Info
} from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from "recharts"

const PREVENTION_RATE = 0.80           // نَبَأ يمنع 80% من التوقفات المفاجئة
const MAINTENANCE_SAVING = 0.65        // توفير 65% من تكاليف الصيانة التفاعلية
const NABA_ANNUAL_COST_PER_GEN = 4000  // تكلفة نَبَأ السنوية لكل مولد (ريال)

const PRESET_SECTORS = [
  { label: "مستشفى",        generators: 8,  downtime_hours: 120, hourly_cost: 15000 },
  { label: "فندق 5 نجوم",   generators: 6,  downtime_hours: 90,  hourly_cost: 10000 },
  { label: "مصنع إنتاج",    generators: 12, downtime_hours: 200, hourly_cost: 25000 },
  { label: "مركز بيانات",   generators: 20, downtime_hours: 50,  hourly_cost: 50000 },
  { label: "مجمع تجاري",    generators: 5,  downtime_hours: 60,  hourly_cost: 8000  },
]

const RISK_COLOR = "#DC2626"
const SAFE_COLOR = "#16A34A"
const GOLD_COLOR = "#C9A84C"
const CYAN_COLOR = "#00B8D9"

export default function ROI() {
  const [generators,    setGenerators]    = useState(6)
  const [downtimeHours, setDowntimeHours] = useState(90)
  const [hourlyCost,    setHourlyCost]    = useState(10000)
  const [showDetails,   setShowDetails]   = useState(true)

  const applyPreset = (p) => {
    setGenerators(p.generators)
    setDowntimeHours(p.downtime_hours)
    setHourlyCost(p.hourly_cost)
  }

  const calc = useCallback(() => {
    const annual_downtime_cost    = generators * downtimeHours * hourlyCost
    const reactive_maint_cost     = annual_downtime_cost * 0.30
    const total_traditional_cost  = annual_downtime_cost + reactive_maint_cost

    const prevented_downtime_cost = annual_downtime_cost * PREVENTION_RATE
    const saved_maint_cost        = reactive_maint_cost  * MAINTENANCE_SAVING
    const total_savings           = prevented_downtime_cost + saved_maint_cost

    const naba_cost               = generators * NABA_ANNUAL_COST_PER_GEN
    const net_saving              = total_savings - naba_cost
    const roi_pct                 = naba_cost > 0 ? ((net_saving / naba_cost) * 100) : 0
    const payback_months          = total_savings > 0 ? (naba_cost / (total_savings / 12)) : 0

    return {
      annual_downtime_cost:    Math.round(annual_downtime_cost),
      reactive_maint_cost:     Math.round(reactive_maint_cost),
      total_traditional_cost:  Math.round(total_traditional_cost),
      prevented_downtime_cost: Math.round(prevented_downtime_cost),
      saved_maint_cost:        Math.round(saved_maint_cost),
      total_savings:           Math.round(total_savings),
      naba_cost:               Math.round(naba_cost),
      net_saving:              Math.round(net_saving),
      roi_pct:                 Math.round(roi_pct),
      payback_months:          Math.max(0.1, Math.round(payback_months * 10) / 10),
    }
  }, [generators, downtimeHours, hourlyCost])

  const r = calc()

  const barData = [
    { name: "بدون نَبَأ", cost: r.total_traditional_cost, fill: RISK_COLOR },
    { name: "اشتراك نَبَأ", cost: r.naba_cost,           fill: CYAN_COLOR },
    { name: "الوفورات الصافية", cost: r.net_saving,       fill: SAFE_COLOR },
  ]

  const pieData = [
    { name: "وفورات منع التوقفات", value: r.prevented_downtime_cost, fill: SAFE_COLOR },
    { name: "توفير الصيانة",       value: r.saved_maint_cost,        fill: CYAN_COLOR },
    { name: "تكلفة نَبَأ السنوية",  value: r.naba_cost,               fill: GOLD_COLOR },
  ]

  const fmt = (n) => Number(n || 0).toLocaleString("en-US")

  return (
    <div dir="rtl">
      {/* ── Header ── */}
      <div className="page-header" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
          <div style={{
            width: 48, height: 48, borderRadius: "var(--radius-md)",
            background: "linear-gradient(135deg, var(--accent-gold), #9A7420)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "var(--shadow-sm)",
          }}>
            <TrendingUp size={24} color="#fff" />
          </div>
          <div>
            <h1 className="page-title" style={{ margin: 0 }}>حاسبة العائد المالي وقصة الأثر — ROI</h1>
            <p className="page-subtitle" style={{ margin: 0 }}>
              قارن تكلفة توقف واحد لمولد الديزل مقابل الوفورات السنوية مع نظام «نَبَأ»
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {[
            { icon: <Award size={13} />, label: "منع 80% من التوقفات", color: SAFE_COLOR },
            { icon: <CheckCircle2 size={13} />, label: "خفض 65% من تكاليف الطوارئ", color: CYAN_COLOR },
            { icon: <Clock size={13} />, label: `استرداد خلال ${r.payback_months} شهر`, color: "#9A7420" },
          ].map((b) => (
            <span key={b.label} style={{
              display: "inline-flex", alignItems: "center", gap: "0.35rem",
              padding: "0.35rem 0.75rem", borderRadius: 99,
              background: "var(--bg-card)", border: "1px solid var(--border-subtle)",
              color: b.color, fontSize: "0.78rem", fontWeight: 700,
            }}>
              {b.icon} {b.label}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "330px 1fr", gap: "1.25rem", alignItems: "start" }}>

        {/* ═══ المدخلات ═══ */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="card">
            <div style={cardTitleStyle}>
              <Building2 size={16} style={{ color: CYAN_COLOR }} />
              <span>قطاعات جاهزة للعرض</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
              {PRESET_SECTORS.map((p) => {
                const selected = generators === p.generators && downtimeHours === p.downtime_hours && hourlyCost === p.hourly_cost
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p)}
                    style={{
                      padding: "0.6rem 0.85rem", borderRadius: "var(--radius-sm)", cursor: "pointer",
                      fontWeight: 700, fontSize: "0.84rem", textAlign: "right",
                      background: selected ? "var(--primary-light)" : "var(--bg-primary)",
                      border: `1px solid ${selected ? "var(--primary-action)" : "var(--border-subtle)"}`,
                      color: selected ? "var(--primary-action)" : "var(--text-primary)",
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                    }}
                  >
                    <span>{p.label}</span>
                    <span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{p.generators} مولدات</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="card">
            <div style={cardTitleStyle}>
              <Calculator size={16} style={{ color: GOLD_COLOR }} />
              <span>تخصيص معطيات المنشأة</span>
            </div>

            {[
              { label: "عدد مولدات الديزل", value: generators, setter: setGenerators, min: 1, max: 50, step: 1, unit: "مولد" },
              { label: "متوسط ساعات التوقف سنوياً / مولد", value: downtimeHours, setter: setDowntimeHours, min: 5, max: 500, step: 5, unit: "ساعة" },
              { label: "تكلفة ساعة التوقف الواحدة", value: hourlyCost, setter: setHourlyCost, min: 500, max: 100000, step: 500, unit: "ريال" },
            ].map((f) => (
              <div key={f.label} style={{ marginBottom: "1rem" }}>
                <label className="form-label">{f.label}</label>
                <div style={{ position: "relative" }}>
                  <input
                    type="number"
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    value={f.value}
                    onChange={(e) => f.setter(Math.max(f.min, Number(e.target.value) || f.min))}
                    className="input"
                    style={{ paddingLeft: "3.2rem", fontFamily: "'JetBrains Mono', monospace", direction: "ltr", textAlign: "right" }}
                  />
                  <span style={{ position: "absolute", left: "0.65rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: 700 }}>
                    {f.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={Math.min(f.max, f.value)}
                  onChange={(e) => f.setter(Number(e.target.value))}
                  style={{ width: "100%", accentColor: "var(--primary-action)", marginTop: "0.4rem" }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ═══ النتائج والرسوم البيانية ═══ */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

          {/* 3 بطاقات رئيسية */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.875rem" }}>
            <div className="card" style={{ background: "rgba(220,38,38,0.06)", borderColor: "rgba(220,38,38,0.3)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-secondary)" }}>الخسارة السنوية بدون نَبَأ</span>
                <AlertTriangle size={18} style={{ color: RISK_COLOR }} />
              </div>
              <div style={{ fontSize: "1.45rem", fontWeight: 900, color: RISK_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>
                {fmt(r.total_traditional_cost)} ﷼
              </div>
              <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>توقفات مفاجئة + صيانة طارئة</div>
            </div>

            <div className="card" style={{ background: "rgba(22,163,74,0.06)", borderColor: "rgba(22,163,74,0.3)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-secondary)" }}>الوفورات الصافية مع نَبَأ</span>
                <CheckCircle2 size={18} style={{ color: SAFE_COLOR }} />
              </div>
              <div style={{ fontSize: "1.45rem", fontWeight: 900, color: SAFE_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>
                {fmt(r.net_saving)} ﷼
              </div>
              <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>بعد خصم اشتراك نَبَأ ({fmt(r.naba_cost)} ﷼)</div>
            </div>

            <div className="card" style={{ background: "rgba(201,168,76,0.09)", borderColor: "rgba(201,168,76,0.45)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--text-secondary)" }}>العائد على الاستثمار (ROI)</span>
                <TrendingUp size={18} style={{ color: "#9A7420" }} />
              </div>
              <div style={{ fontSize: "1.45rem", fontWeight: 900, color: "#9A7420", fontFamily: "'JetBrains Mono', monospace" }}>
                {fmt(r.roi_pct)}%
              </div>
              <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>فترة الاسترداد: {r.payback_months} شهر</div>
            </div>
          </div>

          {/* الرسوم البيانية */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="card">
              <div style={cardTitleStyle}>
                <BarChart3 size={16} style={{ color: CYAN_COLOR }} />
                <span>مقارنة التكاليف والوفورات السنوية</span>
              </div>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={barData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E7EC" />
                  <XAxis dataKey="name" tick={{ fill: "#344054", fontSize: 11, fontFamily: "Cairo" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#667085", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(v) => [`${fmt(v)} ﷼`, "القيمة"]} />
                  <Bar dataKey="cost" radius={[6, 6, 0, 0]}>
                    {barData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <div style={cardTitleStyle}>
                <DollarSign size={16} style={{ color: GOLD_COLOR }} />
                <span>توزيع الأثر المالي</span>
              </div>
              <ResponsiveContainer width="100%" height={230}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={3} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${fmt(v)} ﷼`, ""]} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "0.78rem", fontFamily: "Cairo" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* جدول التفاصيل */}
          <div className="card">
            <div
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
              onClick={() => setShowDetails(!showDetails)}
            >
              <div style={{ ...cardTitleStyle, marginBottom: 0 }}>
                <Info size={16} style={{ color: CYAN_COLOR }} />
                <span>التحليل المالي التفصيلي</span>
              </div>
              {showDetails ? <ChevronUp size={18} color="#667085" /> : <ChevronDown size={18} color="#667085" />}
            </div>

            {showDetails && (
              <div className="table-container" style={{ marginTop: "0.875rem" }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>البند المالي</th>
                      <th>الوضع التقليدي (بدون نَبَأ)</th>
                      <th>مع نظام نَبَأ</th>
                      <th>الوفر السنوي</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>خسائر توقف المولدات</td>
                      <td style={{ color: RISK_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(r.annual_downtime_cost)} ﷼</td>
                      <td style={{ color: SAFE_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(Math.round(r.annual_downtime_cost * (1 - PREVENTION_RATE)))} ﷼</td>
                      <td style={{ color: SAFE_COLOR, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>+{fmt(r.prevented_downtime_cost)} ﷼</td>
                    </tr>
                    <tr>
                      <td>تكلفة الصيانة التفاعلية الطارئة</td>
                      <td style={{ color: RISK_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(r.reactive_maint_cost)} ﷼</td>
                      <td style={{ color: SAFE_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(Math.round(r.reactive_maint_cost * (1 - MAINTENANCE_SAVING)))} ﷼</td>
                      <td style={{ color: SAFE_COLOR, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>+{fmt(r.saved_maint_cost)} ﷼</td>
                    </tr>
                    <tr>
                      <td>تكلفة تشغيل نظام نَبَأ</td>
                      <td style={{ color: "var(--text-muted)" }}>—</td>
                      <td style={{ color: "#9A7420", fontFamily: "'JetBrains Mono', monospace" }}>{fmt(r.naba_cost)} ﷼</td>
                      <td style={{ color: "var(--text-muted)", fontFamily: "'JetBrains Mono', monospace" }}>-{fmt(r.naba_cost)} ﷼</td>
                    </tr>
                    <tr style={{ background: "var(--bg-secondary)", fontWeight: 800 }}>
                      <td>الصافي السنوي</td>
                      <td style={{ color: RISK_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>{fmt(r.total_traditional_cost)} ﷼</td>
                      <td style={{ color: "var(--primary)", fontFamily: "'JetBrains Mono', monospace" }}>{fmt(r.total_traditional_cost - r.net_saving)} ﷼</td>
                      <td style={{ color: SAFE_COLOR, fontFamily: "'JetBrains Mono', monospace" }}>+{fmt(r.net_saving)} ﷼</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* خلاصة للجنة التحكيم */}
          <div className="card ai-card" style={{ borderColor: "rgba(201,168,76,0.45)", background: "linear-gradient(135deg, rgba(201,168,76,0.08), rgba(0,184,217,0.07))" }}>
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
              <Zap size={22} style={{ color: "#9A7420", flexShrink: 0, marginTop: 2 }} />
              <div>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.4rem" }}>
                  قصة الأثر المالي أمام لجنة التحكيم — نَبَأ (NABA)
                </h3>
                <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.75 }}>
                  تجنّب توقف مفاجئ واحد لمولد بسعة متوسطة يوفّر آلاف الريالات في الساعة. لمنشأة تضم{" "}
                  <strong>{generators} مولدات</strong> بمعدل{" "}
                  <strong>{downtimeHours} ساعة توقف/سنة</strong> وبتكلفة{" "}
                  <strong>{fmt(hourlyCost)} ﷼/ساعة</strong>، يحقق «نَبَأ» وفورات صافية قدرها{" "}
                  <strong style={{ color: SAFE_COLOR }}>{fmt(r.net_saving)} ﷼ سنوياً</strong> بعائد استثمار{" "}
                  <strong style={{ color: "#9A7420" }}>{fmt(r.roi_pct)}%</strong> واسترداد كامل للتكلفة خلال{" "}
                  <strong style={{ color: "var(--primary-action)" }}>{r.payback_months} شهر فقط</strong>.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

const cardTitleStyle = {
  display: "flex", alignItems: "center", gap: "0.5rem",
  fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)", marginBottom: "0.75rem",
}
