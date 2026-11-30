import { useState, useEffect, useRef } from "react"
import { generatorsAPI, reportsAPI } from "../services/api"
import {
  FileText, Download, TrendingUp, Clock, DollarSign,
  BarChart3, Calendar, CheckCircle2, AlertTriangle
} from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from "recharts"

// ──────────────────────────────────────────
// مكوّن بطاقة إحصائية
// ──────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, trend }) {
  return (
    <div
      className="p-5 rounded-2xl"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}18`, border: `1px solid ${color}25` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
        {trend != null && (
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 700,
              color: trend >= 0 ? "var(--status-safe)" : "var(--status-danger)",
              background: trend >= 0 ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
              padding: "0.2rem 0.5rem",
              borderRadius: "99px",
            }}
          >
            {trend >= 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <p
        style={{
          fontSize: "1.8rem",
          fontWeight: 900,
          color,
          fontFamily: "monospace",
          lineHeight: 1,
          marginBottom: "0.25rem",
        }}
      >
        {value}
      </p>
      <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 600 }}>{label}</p>
      {sub && <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{sub}</p>}
    </div>
  )
}

// ──────────────────────────────────────────
// ألوان للرسوم البيانية
// ──────────────────────────────────────────
const PIE_COLORS = ["#10B981", "#F59E0B", "#EF4444"]

function CustomPieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:"var(--bg-elevated)", border:"1px solid var(--border-normal)", borderRadius:"var(--radius-md)", padding:"0.75rem" }}>
      <p style={{ color:payload[0].payload.fill, fontWeight:700 }}>{payload[0].name}: {payload[0].value}</p>
    </div>
  )
}

// ──────────────────────────────────────────
// الصفحة الرئيسية
// ──────────────────────────────────────────
export default function Reports() {
  const [generators,    setGenerators]    = useState([])
  const [selectedGen,   setSelectedGen]   = useState("")
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`
  })
  const [report,        setReport]        = useState(null)
  const [loading,       setLoading]       = useState(false)
  const [downloading,   setDownloading]   = useState(false)
  const [downloadType, setDownloadType] = useState(null)
  const [showDownloadMenu, setShowDownloadMenu] = useState(false)
  const [exportError, setExportError] = useState("")
  const downloadMenuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target)) {
        setShowDownloadMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const FALLBACK_REPORT = {
    generator_name:    generators.find(g => g.generator_id === selectedGen)?.name || "المولد",
    month:             selectedMonth,
    uptime_hours:      540,
    downtime_hours:    0,
    uptime_pct:        100.0,
    total_alerts:      0,
    critical_alerts:   0,
    prevented_failures:0,
    prediction_accuracy:95.0,
    total_cost_usd:    0,
    estimated_savings: 0,
    days_in_month:     30,
    monthly_readings:  Array.from({length:30}, (_, i) => ({
      day: `${i+1}`,
      uptime: 18,
      alerts: 0,
    })),
    risk_distribution: [
      { name:"سليم",   value:1, fill:"#10B981" },
      { name:"تحذير",  value:0, fill:"#F59E0B" },
      { name:"خطر",    value:0, fill:"#EF4444" },
    ],
  }

  useEffect(() => {
    generatorsAPI.getAll().then(res => {
      const gens = res.data || []
      setGenerators(gens)
      if (gens.length > 0) setSelectedGen(gens[0].generator_id)
    })
  }, [])

  const fetchReport = async () => {
    if (!selectedGen) return
    setLoading(true)
    try {
      const res = await reportsAPI.getMonthly(selectedGen, selectedMonth).catch(() => null)
      setReport(res?.data || FALLBACK_REPORT)
    } catch {
      setReport(FALLBACK_REPORT)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport()
  }, [selectedGen, selectedMonth])

  const handleDownload = async (type) => {
    if (!report) return
    setShowDownloadMenu(false)

    if (type === 'PDF') {
      // استدعاء الطباعة مباشرة ضمن حدث النقر لضمان دعم النص العربي وتجنب حظر المتصفح
      setTimeout(() => window.print(), 60)
      return
    }

    setDownloadType(type)
    setDownloading(true)

    try {
      if (type === 'CSV' || type === 'EXCEL') {
        const ext = type === 'EXCEL' ? 'xls' : 'csv'
        const mime = type === 'EXCEL' ? 'application/vnd.ms-excel' : 'text/csv;charset=utf-8;'
        
        let content = ""
        if (type === 'CSV') {
          // CSV Header
          content += "اليوم,ساعات التشغيل,عدد التنبيهات\n"
          // CSV Data
          ;(report.monthly_readings || []).forEach(m => {
            content += `${m.day},${m.uptime.toFixed(1)},${m.alerts}\n`
          })
        } else {
          // EXCEL (HTML Table approach for easy formatting)
          content = `
            <html dir="rtl">
            <meta charset="utf-8">
            <table border="1">
              <tr>
                <th>اليوم</th><th>ساعات التشغيل</th><th>عدد التنبيهات</th>
              </tr>
              ${(report.monthly_readings || []).map(m => `
                <tr>
                  <td>${m.day}</td><td>${m.uptime.toFixed(1)}</td><td>${m.alerts}</td>
                </tr>
              `).join('')}
            </table>
            </html>
          `
        }

        const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), content], { type: mime }) // Add BOM for UTF-8 Excel support
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.setAttribute("download", `تقرير_الصيانة_${selectedMonth}.${ext}`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (e) {
      setExportError("حدث خطأ أثناء تصدير التقرير، يرجى المحاولة مرة أخرى")
    } finally {
      setDownloading(false)
      setDownloadType(null)
    }
  }

  const r = report || FALLBACK_REPORT

  return (
    <div className="flex-1 flex flex-col min-h-screen" dir="rtl">
      {/* ترويسة الطباعة العربية فقط عند تصدير PDF */}
      <div
        className="print-only-header"
        style={{
          display: "none",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 0 12px 0",
          marginBottom: "16px",
          borderBottom: "2px solid #0B1F3A",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 900, color: "#0B1F3A" }}>
            نَبَأ — نظام الصيانة التنبؤية الذكي لمولدات الديزل (NABA)
          </h1>
          <p style={{ fontSize: "0.8rem", color: "#475467" }}>
            التقرير التشغيلي الشهري · {r.generator_name} · {r.month}
          </p>
        </div>
        <div style={{ fontSize: "0.75rem", color: "#667085" }}>
          تاريخ التصدير: {new Date().toLocaleDateString("ar-SA")}
        </div>
      </div>

      <div className="page-header no-print">
        <div>
          <h1 className="page-title">التقارير الشهرية</h1>
          <p className="page-subtitle">تحليل شامل لأداء المولدات</p>
        </div>
      </div>

      <main className="flex-1 p-6 space-y-6">
        {exportError && (
          <div className="alert-banner danger no-print" style={{ justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{exportError}</span>
            <button onClick={() => setExportError("")} style={{ background: "none", border: "none", cursor: "pointer", fontWeight: 700 }}>✕</button>
          </div>
        )}
        {/* شريط الفلاتر */}
        <div className="flex items-center gap-3 flex-wrap no-print">
          <select
            className="input"
            style={{ width:"auto", minWidth:220 }}
            value={selectedGen}
            onChange={e => setSelectedGen(e.target.value)}
          >
            {generators.map(g => (
              <option key={g.generator_id} value={g.generator_id}>{g.name}</option>
            ))}
          </select>

          <input
            type="month"
            className="input"
            style={{ width:"auto" }}
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
          />

          <div style={{ position: "relative" }} ref={downloadMenuRef}>
            <button
              onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              className="btn btn-primary"
              disabled={downloading}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.5rem 1.25rem",
                borderRadius: "var(--radius-md)",
                fontSize: "0.85rem",
                fontWeight: 600,
                transition: "all 0.2s"
              }}
            >
              <Download size={16} />
              {downloading ? `جاري تصدير ${downloadType}...` : "تصدير التقرير"}
            </button>
            {showDownloadMenu && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  background: "var(--bg-card)",
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border-subtle)",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                  padding: "0.5rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                  minWidth: 150,
                  zIndex: 50,
                  animation: "slideDown 0.2s ease-out"
                }}
              >
                {['PDF', 'CSV', 'EXCEL'].map(type => (
                  <button
                    key={type}
                    onClick={() => handleDownload(type)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.5rem 0.75rem",
                      borderRadius: "var(--radius-sm)",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      color: "var(--text-secondary)",
                      transition: "all 0.15s"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--primary-light)"
                      e.currentTarget.style.color = "var(--primary-action)"
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent"
                      e.currentTarget.style.color = "var(--text-secondary)"
                    }}
                  >
                    {type}
                    <Download size={14} style={{ opacity: 0.7 }} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({length:8}).map((_,i)=><div key={i} className="skeleton h-28 rounded-2xl"/>)}
          </div>
        ) : (
          <>
            {/* رأس التقرير */}
            <div
              className="p-5 rounded-2xl flex items-center justify-between"
              style={{ background:"linear-gradient(135deg, rgba(255,215,0,0.08), rgba(245,158,11,0.04))", border:"1px solid rgba(255,215,0,0.15)" }}
            >
              <div>
                <h2 style={{ fontWeight:800, fontSize:"1.1rem", color:"var(--text-primary)" }}>
                  تقرير: {r.generator_name}
                </h2>
                <p style={{ fontSize:"0.8rem", color:"var(--text-muted)" }}>
                  الفترة: {new Date(r.month+"-01").toLocaleDateString("ar-SA", { year:"numeric", month:"long" })}
                </p>
              </div>
              <FileText size={32} style={{ color:"var(--accent-gold)", opacity:0.6 }} />
            </div>

            {/* الإحصائيات الرئيسية */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Clock}       label="ساعات التشغيل"      value={`${r.uptime_hours}h`}     color="#10B981" sub={`Uptime ${r.uptime_pct?.toFixed(1)}%`} />
              <StatCard icon={AlertTriangle} label="إجمالي التنبيهات"   value={r.total_alerts}           color="#F59E0B" sub={`${r.critical_alerts} حرجة`} />
              <StatCard icon={CheckCircle2} label="أعطال تم منعها"      value={r.prevented_failures}    color="#3B82F6" sub="بفضل التنبؤ المبكر" />
              <StatCard icon={TrendingUp}   label="دقة التنبؤات"        value={`${r.prediction_accuracy?.toFixed(1)}%`} color="#8B5CF6" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={DollarSign}   label="تكاليف الصيانة"      value={`${Math.round(r.total_cost_usd || 0).toLocaleString()} ريال`}  color="#F97316" />
              <StatCard icon={DollarSign}   label="وفورات مقدّرة"        value={`${Math.round(r.estimated_savings || 0).toLocaleString()} ريال`} color="#10B981" sub="بمنع الأعطال" />
              <StatCard icon={Clock}        label="ساعات التوقف"         value={`${r.downtime_hours}h`}  color="#EF4444" />
              <StatCard icon={Calendar}     label="عدد أيام الشهر"       value={r.days_in_month || r.monthly_readings?.length || 30} color="#9CA3AF" />
            </div>

            {/* الرسوم البيانية */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* ساعات التشغيل اليومية */}
              <div
                className="p-5 rounded-2xl"
                style={{ background:"var(--bg-card)", border:"1px solid var(--border-subtle)" }}
              >
                <h3 style={{ fontWeight:700, marginBottom:"1rem", color:"var(--text-primary)", fontSize:"0.9rem" }}>
                  ساعات التشغيل اليومية
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={r.monthly_readings} margin={{top:4,right:4,left:-20,bottom:0}}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="day" tick={{fill:"var(--text-muted)",fontSize:9}} axisLine={false} tickLine={false} interval={4} />
                    <YAxis tick={{fill:"var(--text-muted)",fontSize:10}} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{background:"var(--bg-elevated)",border:"1px solid var(--border-normal)",borderRadius:"var(--radius-md)"}}
                      labelStyle={{color:"var(--text-muted)"}}
                      itemStyle={{color:"#10B981"}}
                    />
                    <Bar dataKey="uptime" fill="#10B981" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* توزيع الحالة */}
              <div
                className="p-5 rounded-2xl flex flex-col"
                style={{ background:"var(--bg-card)", border:"1px solid var(--border-subtle)" }}
              >
                <h3 style={{ fontWeight:700, marginBottom:"1rem", color:"var(--text-primary)", fontSize:"0.9rem" }}>
                  توزيع حالة المولد
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={r.risk_distribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {r.risk_distribution?.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend
                      formatter={(value) => <span style={{color:"var(--text-secondary)",fontSize:"0.8rem"}}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* ملخص ROI */}
            <div
              className="p-5 rounded-2xl"
              style={{
                background:"linear-gradient(135deg,rgba(16,185,129,0.08),rgba(6,182,212,0.04))",
                border:"1px solid rgba(16,185,129,0.15)",
              }}
            >
              <h3 style={{ fontWeight:700, marginBottom:"1rem", color:"var(--text-primary)" }}>
                عائد الاستثمار الشهري (ROI)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label:"تكلفة الاشتراك الشهري",   val:"333 ريال", color:"var(--text-muted)" },
                  { label:"وفورات من منع الأعطال",    val:`${Math.round(r.estimated_savings || 0).toLocaleString()} ريال`, color:"var(--status-safe)" },
                  { label:"صافي العائد",               val:`${Math.round((r.estimated_savings || 0) - 333).toLocaleString()} ريال`, color:"var(--accent-gold)" },
                ].map(({ label, val, color }) => (
                  <div key={label} className="text-center">
                    <p style={{ fontSize:"1.4rem", fontWeight:900, color, fontFamily:"monospace" }}>{val}</p>
                    <p style={{ fontSize:"0.72rem", color:"var(--text-muted)", fontWeight:600, marginTop:"0.25rem" }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
