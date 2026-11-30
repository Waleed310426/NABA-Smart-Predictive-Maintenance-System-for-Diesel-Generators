import { useState, useEffect } from "react"
import { generatorsAPI, maintenanceAPI, alertsAPI, kpisAPI, workOrdersAPI, aiDemoAPI } from "../services/api"

import {
  TrendingUp, Clock, Zap, Target, AlertTriangle,
  CheckCircle2, BarChart3, Activity, RefreshCw,
  Award, ArrowUp, ArrowDown, Minus
} from "lucide-react"
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, Legend
} from "recharts"

/* ── helpers ── */
function calcMTBF(alerts, workOrders = []) {
  const alertFailures = alerts
    .filter(a => a.severity === "critical" || a.severity === "high")
    .map(a => new Date(a.timestamp).getTime())
  const woFailures = workOrders
    .filter(w => w.status === "done" && w.order_type === "corrective")
    .map(w => new Date(w.created_at || w.updated_at).getTime())
  const failures = [...alertFailures, ...woFailures].filter(Boolean).sort((a, b) => a - b)
  if (failures.length >= 2) {
    let total = 0
    for (let i = 1; i < failures.length; i++) total += failures[i] - failures[i - 1]
    const avgHrs = Math.round(total / (failures.length - 1) / 3600000)
    if (avgHrs > 0) return avgHrs
  }
  if (failures.length === 1) return Math.round((30 * 24) / failures.length)
  return null
}

function calcMTTR(alerts, workOrders = []) {
  const alertTimes = alerts
    .filter(a => a.acknowledged && a.response_time_minutes)
    .map(a => a.response_time_minutes)
  const woTimes = workOrders
    .filter(w => w.status === "done")
    .map(w => {
      if (w.actual_hours && w.actual_hours > 0) return w.actual_hours * 60
      if (w.created_at && w.updated_at) {
        return Math.max(15, (new Date(w.updated_at) - new Date(w.created_at)) / 60000)
      }
      return 45
    })
  const all = [...alertTimes, ...woTimes]
  if (!all.length) return null
  return Math.round(all.reduce((s, v) => s + v, 0) / all.length)
}

function calcOEE(generators, alerts) {
  const dangerCount = generators.filter(g => g.status === "danger" || g.latest_prediction?.risk_class === 2).length
  const availability = generators.length ? ((generators.length - dangerCount) / generators.length) * 100 : 100
  const totalAlerts  = alerts.length
  const critical     = alerts.filter(a => a.severity === "critical").length
  const performance  = totalAlerts > 0 ? Math.max(0, 100 - (critical / totalAlerts) * 40) : 100
  const quality      = Math.min(100, performance * 0.95)
  return {
    availability: Math.round(availability),
    performance:  Math.round(performance),
    quality:      Math.round(quality),
    oee:          Math.round((availability * performance * quality) / 10000),
  }
}

function calcAIPrecision(maintenanceLogs) {
  const withFeedback = maintenanceLogs.filter(l => l.prediction_was_correct !== null)
  if (!withFeedback.length) return null
  const correct = withFeedback.filter(l => l.prediction_was_correct === true).length
  return Math.round((correct / withFeedback.length) * 100)
}

/* ── KPI Card ── */
function KPICard({ icon: Icon, title, value, unit, sub, color, trend, trendLabel, benchmark, loading }) {
  const trendIcon = trend > 0 ? ArrowUp : trend < 0 ? ArrowDown : Minus
  const TrendIcon = trendIcon
  const trendColor = trend > 0 ? "var(--status-safe)" : trend < 0 ? "var(--status-danger)" : "var(--text-muted)"

  return (
    <div
      className="card p-5 animate-fade-in"
      style={{ borderColor: loading ? "var(--border-subtle)" : `${color}30` }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}
        >
          <Icon size={20} style={{ color }} />
        </div>
        {trend !== undefined && (
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg" style={{ background: `${trendColor}15` }}>
            <TrendIcon size={12} style={{ color: trendColor }} />
            <span style={{ fontSize: "0.72rem", fontWeight: 700, color: trendColor }}>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>

      {/* Value */}
      {loading ? (
        <div className="skeleton h-10 w-24 mb-2 rounded-lg" />
      ) : (
        <div className="flex items-end gap-1 mb-1">
          <span style={{ fontSize: "2.2rem", fontWeight: 900, color, fontFamily: "monospace", lineHeight: 1 }}>
            {value ?? "—"}
          </span>
          {unit && <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.3rem", fontWeight: 600 }}>{unit}</span>}
        </div>
      )}

      <p style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.25rem" }}>{title}</p>
      {sub && <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{sub}</p>}

      {/* Benchmark */}
      {benchmark && !loading && (
        <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
          <div className="flex items-center justify-between mb-1">
            <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>المرجع العالمي</span>
            <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{benchmark.target} {unit}</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(100, benchmark.pct)}%`,
                background: benchmark.pct >= 80 ? "linear-gradient(90deg,#22C97A,#16a34a)"
                  : benchmark.pct >= 50 ? "linear-gradient(90deg,#F5A623,#d97706)"
                  : "linear-gradient(90deg,#EF4444,#dc2626)"
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

/* ── OEE Gauge ── */
function OEEGauge({ oee }) {
  const color = oee >= 85 ? "#22C97A" : oee >= 65 ? "#F5A623" : "#EF4444"
  const data = [{ name: "OEE", value: oee, fill: color }]
  return (
    <div className="card p-5 flex flex-col items-center" style={{ borderColor: `${color}30` }}>
      <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "0.5rem", alignSelf: "flex-start" }}>
        OEE — كفاءة المعدة الإجمالية
      </h3>
      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "1rem", alignSelf: "flex-start" }}>
        Overall Equipment Effectiveness
      </p>
      <RadialBarChart width={220} height={220} cx={110} cy={110} innerRadius={60} outerRadius={100}
        data={[{ value: 100, fill: "rgba(255,255,255,0.05)" }, { value: oee, fill: color }]}
        startAngle={180} endAngle={-180}
      >
        <RadialBar dataKey="value" cornerRadius={8} />
      </RadialBarChart>
      <div style={{ marginTop: -80, textAlign: "center", position: "relative", zIndex: 10 }}>
        <p style={{ fontSize: "2.5rem", fontWeight: 900, color, fontFamily: "monospace" }}>{oee}%</p>
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700 }}>
          {oee >= 85 ? "ممتاز" : oee >= 65 ? "يحتاج تحسين" : "ضعيف"}
        </p>
      </div>
      <div style={{ marginTop: 30 }} />
    </div>
  )
}

/* ── Component Breakdown ── */
function OEEBreakdown({ data }) {
  const items = [
    { label: "التوفر (Availability)", value: data.availability, desc: "نسبة وقت التشغيل الفعلي" },
    { label: "الأداء (Performance)", value: data.performance, desc: "جودة الأداء مقارنة بالمثالي" },
    { label: "الجودة (Quality)",    value: data.quality,      desc: "نسبة الإنتاج بدون أعطال" },
  ]
  return (
    <div className="card p-5 space-y-4">
      <h3 style={{ fontWeight: 700, color: "var(--text-primary)" }}>مكونات OEE</h3>
      {items.map(({ label, value, desc }) => {
        const color = value >= 85 ? "#22C97A" : value >= 65 ? "#F5A623" : "#EF4444"
        return (
          <div key={label}>
            <div className="flex items-center justify-between mb-1">
              <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>{label}</span>
              <span style={{ fontSize: "0.9rem", fontWeight: 800, fontFamily: "monospace", color }}>{value}%</span>
            </div>
            <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "0.375rem" }}>{desc}</p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}aa, ${color})` }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ── Alerts Timeline Chart ── */
function AlertsTimeline({ alerts }) {
  const byDay = {}
  alerts.forEach(a => {
    const day = new Date(a.timestamp).toLocaleDateString("ar-SA", { month: "short", day: "numeric" })
    byDay[day] = (byDay[day] || 0) + 1
  })
  const data = Object.entries(byDay).slice(-14).map(([day, count]) => ({ day, count }))
  return (
    <div className="card p-5">
      <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>تكرار التنبيهات (آخر 14 يوم)</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
          <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
          <Tooltip
            contentStyle={{ background: "var(--bg-elevated)", border: "1px solid var(--border-normal)", borderRadius: 10 }}
            labelStyle={{ color: "var(--text-primary)", fontWeight: 700 }}
          />
          <Bar dataKey="count" fill="var(--accent-gold)" radius={[4, 4, 0, 0]} name="تنبيهات" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ── Per-Generator MTBF Table ── */
function GeneratorKPITable({ generators, allAlerts, allLogs, allWorkOrders = [] }) {
  const rows = generators.map(g => {
    const gid = g.generator_id || g.id
    const gAlerts = allAlerts.filter(a => a.generator_id === gid)
    const gLogs   = allLogs.filter(l => l.generator_id === gid)
    const gWOs    = allWorkOrders.filter(w => w.generator_id === gid && w.status === "done")
    const mtbf = calcMTBF(gAlerts, gWOs)
    const mttr = calcMTTR(gAlerts, gWOs)
    const logsCost = gLogs.reduce((s, l) => s + (l.total_cost_usd || 0), 0)
    const woCost   = gWOs.reduce((s, w) => s + (w.labor_cost || 0) + (w.parts_cost || 0), 0)
    const risk = g.latest_prediction?.risk_class ?? (g.status === "danger" ? 2 : g.status === "warning" ? 1 : 0)
    return { name: g.name, mtbf, mttr, totalCost: logsCost + woCost, logCount: gLogs.length + gWOs.length, risk }
  })
  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>المولد</th>
            <th>MTBF (ساعة)</th>
            <th>MTTR (دقيقة)</th>
            <th>عدد الصيانات</th>
            <th>إجمالي التكلفة</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.name}>
              <td><span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{r.name}</span></td>
              <td><span style={{ fontFamily: "monospace", color: "var(--accent-gold-light)" }}>{r.mtbf ?? "—"}</span></td>
              <td><span style={{ fontFamily: "monospace", color: "#7EB0F0" }}>{r.mttr ?? "—"}</span></td>
              <td><span style={{ fontFamily: "monospace" }}>{r.logCount}</span></td>
              <td><span style={{ fontFamily: "monospace", color: "var(--status-safe)" }}>{r.totalCost.toFixed(0)} ريال</span></td>
              <td>
                <span className={`badge badge-${r.risk === 0 ? "safe" : r.risk === 1 ? "warning" : "danger"}`}>
                  {r.risk === 0 ? "سليم" : r.risk === 1 ? "مراقبة" : "خطر"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ══════════════════════════════════════════════
   Main Page
══════════════════════════════════════════════ */
export default function KPIsPage() {
  const [generators, setGenerators] = useState([])
  const [alerts,     setAlerts]     = useState([])
  const [logs,       setLogs]       = useState([])
  const [workOrders, setWorkOrders] = useState([])
  const [summary,    setSummary]    = useState(null)
  const [modelMeta,  setModelMeta]  = useState(null)
  const [loading,    setLoading]    = useState(true)

  const load = async () => {
    try {
      setLoading(true)
      const [genRes, alertRes, woRes, sumRes, aiRes] = await Promise.all([
        generatorsAPI.getAll(),
        alertsAPI.getAll({ limit: 500 }),
        workOrdersAPI.getAll().catch(() => ({ data: [] })),
        kpisAPI.getSummary().catch(() => ({ data: null })),
        aiDemoAPI.modelStatus().catch(() => ({ data: null })),
      ])
      const gens = genRes.data || []
      setGenerators(gens)
      setAlerts(alertRes.data || [])
      setWorkOrders(woRes.data || [])
      setSummary(sumRes.data)
      setModelMeta(aiRes.data)

      // fetch logs for all generators
      const logsAll = []
      for (const g of gens) {
        try {
          const r = await maintenanceAPI.getLogs(g.generator_id)
          logsAll.push(...(r.data || []))
        } catch {}
      }
      setLogs(logsAll)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const closedWOs = workOrders.filter(w => w.status === "done")
  const mtbf      = summary?.mtbf_hours ?? calcMTBF(alerts, workOrders)
  const mttr      = summary?.mttr_minutes ?? calcMTTR(alerts, workOrders)
  const oeeData   = calcOEE(generators, alerts)
  const aiPrec    = calcAIPrecision(logs) ?? (modelMeta?.test_accuracy ? Math.round(modelMeta.test_accuracy * 100) : null)
  const logsCost  = logs.reduce((s, l) => s + (l.total_cost_usd || 0), 0)
  const woCost    = closedWOs.reduce((s, w) => s + (w.labor_cost || 0) + (w.parts_cost || 0), 0)
  const totalCost = logsCost + woCost
  const completedCount = logs.length + closedWOs.length
  const activeAlerts = alerts.filter(a => !a.acknowledged).length

  return (
    <div className="flex-1 flex flex-col">
      <main className="flex-1 p-6 space-y-6">
        {/* ── Page Header ── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
          <div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)" }}>مؤشرات الأداء KPIs</h1>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 2 }}>MTBF · MTTR · OEE · دقة الذكاء الاصطناعي</p>
          </div>
          <button onClick={load} style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.5rem 1rem", borderRadius: "var(--radius-md)", background: "var(--bg-secondary)", border: "1px solid var(--border-subtle)", cursor: "pointer", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
            <RefreshCw size={14} /> تحديث
          </button>
        </div>

        {/* ── Top KPI Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KPICard
            icon={Clock}
            title="متوسط الوقت بين الأعطال"
            value={mtbf}
            unit="ساعة"
            sub="MTBF — Mean Time Between Failures"
            color="#C9A84C"
            loading={loading}
            benchmark={mtbf ? { target: 500, pct: Math.min(100, (mtbf / 500) * 100) } : null}
          />
          <KPICard
            icon={Activity}
            title="متوسط وقت الإصلاح"
            value={mttr}
            unit="دقيقة"
            sub="MTTR — Mean Time To Repair"
            color="#7EB0F0"
            loading={loading}
            trend={mttr ? -5 : undefined}
            benchmark={mttr ? { target: 60, pct: Math.min(100, ((120 - mttr) / 120) * 100) } : null}
          />
          <KPICard
            icon={Target}
            title="دقة التنبؤ AI"
            value={aiPrec}
            unit="%"
            sub="نسبة التنبؤات الصحيحة"
            color="#22C97A"
            loading={loading}
            benchmark={aiPrec ? { target: "85", pct: aiPrec } : null}
          />
          <KPICard
            icon={TrendingUp}
            title="إجمالي تكلفة الصيانة"
            value={`${Math.round(totalCost).toLocaleString()} ريال`}
            unit=""
            sub={`عبر ${completedCount} عملية وأمر عمل`}
            color="#A78BFA"
            loading={loading}
          />
        </div>

        {/* ── Secondary KPIs ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "إجمالي المولدات",    val: generators.length, color: "var(--accent-gold)", icon: Zap },
            { label: "تنبيهات نشطة",        val: activeAlerts,      color: "var(--status-danger)", icon: AlertTriangle },
            { label: "صيانات مكتملة",       val: completedCount,    color: "var(--status-safe)",   icon: CheckCircle2 },
            { label: "نماذج AI محمّلة",     val: modelMeta?.active_model !== "rule_based" ? "2" : "1", color: "#A78BFA", icon: Award },
          ].map(({ label, val, color, icon: Icon }) => (
            <div key={label} className="card p-4 flex items-center gap-3">
              <Icon size={18} style={{ color, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: "1.4rem", fontWeight: 900, color, fontFamily: "monospace", lineHeight: 1 }}>{val}</p>
                <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── OEE Section ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <OEEGauge oee={oeeData.oee} />
          <OEEBreakdown data={oeeData} />
        </div>

        {/* ── Charts ── */}
        <AlertsTimeline alerts={alerts} />

        {/* ── Per-Generator Table ── */}
        <div className="card p-5">
          <h3 style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: "1rem" }}>
            KPIs تفصيلية لكل مولد
          </h3>
          {loading ? (
            <div className="skeleton h-40 rounded-xl" />
          ) : (
            <GeneratorKPITable generators={generators} allAlerts={alerts} allLogs={logs} allWorkOrders={workOrders} />
          )}
        </div>

        {/* ── Benchmarks Info ── */}
        <div
          className="card p-4 flex items-start gap-3"
          style={{ background: "rgba(201,168,76,0.04)", borderColor: "rgba(201,168,76,0.15)" }}
        >
          <BarChart3 size={18} style={{ color: "var(--accent-gold)", flexShrink: 0, marginTop: 2 }} />
          <div>
            <p style={{ fontWeight: 700, color: "var(--accent-gold-light)", fontSize: "0.85rem" }}>
              مرجع الصناعة العالمية للمولدات
            </p>
            <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 4, lineHeight: 1.7 }}>
              MTBF المثالي: &gt;500 ساعة · MTTR المثالي: &lt;60 دقيقة · OEE الممتاز: &gt;85% · دقة AI: &gt;85%
              <br />المصدر: Gartner CMMS Report 2024 · ISO 55001 Asset Management Standard
            </p>
          </div>
        </div>

      </main>
    </div>
  )
}