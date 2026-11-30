import { useEffect, useState } from "react"
import { useGeneratorsStore } from "../store/generatorsStore"
import { predictionsAPI } from "../services/api"
import { CheckCircle2, AlertTriangle, Zap, Activity, BrainCircuit, RefreshCw, BarChart3 } from "lucide-react"
import { useNavigate } from "react-router-dom"

function StatCard({ label, value, icon: Icon, color, subtitle }) {
  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--text-secondary)" }}>{label}</p>
        <div style={{
          width: 32, height: 32, borderRadius: "var(--radius-sm)",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: color.bg, color: color.text
        }}>
          <Icon size={18} />
        </div>
      </div>
      <p style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text-primary)", fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginTop: "0.25rem" }}>
        {value}
      </p>
      {subtitle && (
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{subtitle}</p>
      )}
    </div>
  )
}

export default function Overview() {
  const { generators, loading, fetchOverview } = useGeneratorsStore()
  const stats = useGeneratorsStore((s) => s.stats())
  const navigate = useNavigate()
  const [aiPredictions, setAiPredictions] = useState([])

  const loadAll = () => {
    fetchOverview()
    predictionsAPI.getAll()
      .then((res) => {
        const list = (res.data || [])
          .map((p) => ({
            id: p.generator_id,
            generator: p.generator_name,
            risk: Math.round((p.risk_probability || 0) * 100),
            time: p.risk_class >= 2 ? "فوري (أقل من 48 ساعة)" : p.risk_class === 1 ? "خلال أسبوع" : "وضع مستقر",
            issue: p.predicted_cause || "التشغيل ضمن النطاق الطبيعي الآمن",
          }))
          .slice(0, 4)
        setAiPredictions(list)
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadAll()
  }, [])

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">لوحة التحكم الرئيسية</h1>
          <p className="page-subtitle">مرحباً بك في <strong style={{ color: "var(--primary)" }}>نَبَأ</strong> — نظام الصيانة التنبؤية الذكي لمولدات الديزل (NABA)</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button onClick={loadAll} className="btn btn-secondary btn-icon" disabled={loading}>
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
          <button className="btn btn-primary" onClick={() => navigate("/generators")}>
            إدارة المولدات
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <StatCard
          label="إجمالي المولدات" value={generators.length} icon={Zap}
          color={{ bg: "var(--primary-light)", text: "var(--primary-action)" }}
          subtitle="في جميع المواقع"
        />
        <StatCard
          label="مولدات سليمة" value={stats.safe} icon={CheckCircle2}
          color={{ bg: "rgba(22,163,74,0.1)", text: "var(--status-normal)" }}
          subtitle={`${Math.round((stats.safe / Math.max(generators.length, 1)) * 100)}% من الإجمالي`}
        />
        <StatCard
          label="تحت المراقبة" value={stats.warning} icon={Activity}
          color={{ bg: "rgba(245,158,11,0.1)", text: "var(--status-watch)" }}
          subtitle="تحذيرات متوسطة"
        />
        <StatCard
          label="في خطر" value={stats.danger} icon={AlertTriangle}
          color={{ bg: "rgba(220,38,38,0.1)", text: "var(--status-danger)" }}
          subtitle="تتطلب صيانة فورية"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <BarChart3 size={18} style={{ color: "var(--primary-action)" }} />
                الحالة الصحية للمولدات
              </h2>
            </div>
            {/* رسم بياني مبسط أو قائمة */}
            {loading ? (
              <div className="skeleton" style={{ height: 200 }} />
            ) : generators.length === 0 ? (
              <div className="empty-state" style={{ padding: "2rem" }}>
                <Zap size={24} style={{ color: "var(--text-light)" }} />
                <p>لا توجد بيانات</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {generators.slice(0, 5).map(g => {
                  const score = g.health_score ?? 0
                  const isGood = score > 75
                  const isWarn = score > 50 && score <= 75
                  const barColor = isGood
                    ? "linear-gradient(90deg,#16a34a,#22c55e)"
                    : isWarn
                    ? "linear-gradient(90deg,#d97706,#f59e0b)"
                    : "linear-gradient(90deg,#dc2626,#ef4444)"
                  const badgeColor = isGood
                    ? { bg: "rgba(22,163,74,0.12)", text: "#16a34a" }
                    : isWarn
                    ? { bg: "rgba(217,119,6,0.12)", text: "#d97706" }
                    : { bg: "rgba(220,38,38,0.12)", text: "#dc2626" }
                  const statusLabel = isGood ? "سليم" : isWarn ? "مراقبة" : "خطر"

                  return (
                    <div key={g.generator_id || g.id} style={{
                      display: "flex", alignItems: "center", gap: "0.875rem",
                      padding: "0.625rem 0.75rem",
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-secondary)",
                      border: "1px solid var(--border-subtle)",
                      transition: "box-shadow 0.2s",
                    }}>
                      {/* دائرة المؤشر */}
                      <div style={{
                        width: 40, height: 40, borderRadius: "50%",
                        background: `conic-gradient(${isGood ? "#22c55e" : isWarn ? "#f59e0b" : "#ef4444"} ${score * 3.6}deg, var(--bg-tertiary) 0deg)`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                        position: "relative",
                      }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: "50%",
                          background: "var(--bg-secondary)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <span style={{ fontSize: "0.6rem", fontWeight: 800, fontFamily: "'JetBrains Mono',monospace", color: isGood ? "#16a34a" : isWarn ? "#d97706" : "#dc2626" }}>
                            {score}
                          </span>
                        </div>
                      </div>

                      {/* المعلومات */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {g.name}
                        </p>
                        <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {g.location}
                        </p>
                      </div>

                      {/* شريط التقدم */}
                      <div style={{ width: "32%", flexShrink: 0 }}>
                        <div style={{
                          height: 7, borderRadius: 99,
                          background: "var(--bg-tertiary)",
                          overflow: "hidden",
                        }}>
                          <div style={{
                            height: "100%",
                            width: `${score}%`,
                            background: barColor,
                            borderRadius: 99,
                            transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
                          }} />
                        </div>
                      </div>

                      {/* badge الحالة */}
                      <span style={{
                        fontSize: "0.7rem", fontWeight: 700,
                        padding: "2px 8px", borderRadius: 99,
                        background: badgeColor.bg, color: badgeColor.text,
                        flexShrink: 0, minWidth: 44, textAlign: "center",
                      }}>
                        {statusLabel}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {/* AI Predictions Summary */}
          <div className="ai-card">
            <h2 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "var(--ai-text)", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <BrainCircuit size={18} />
              تحليلات الذكاء الاصطناعي
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {aiPredictions.length === 0 ? (
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", padding: "1rem 0" }}>
                  لا توجد تنبؤات مسجلة حالياً
                </p>
              ) : aiPredictions.map((p, i) => {
                const riskColor = p.risk > 50 ? "var(--status-danger)" : p.risk > 20 ? "var(--status-warning)" : "var(--status-normal)"
                return (
                  <div key={p.id || i} style={{ background: "rgba(255,255,255,0.75)", padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--ai-border)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                      <span style={{ fontSize: "0.8125rem", fontWeight: 700 }}>{p.generator}</span>
                      <span style={{ fontSize: "0.75rem", fontWeight: 800, color: riskColor }}>{p.risk}% خطر</span>
                    </div>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "0.25rem" }}>{p.issue}</p>
                    <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", background: "var(--bg-secondary)", padding: "2px 6px", borderRadius: 4 }}>
                      الإطار الزمني: {p.time}
                    </span>
                  </div>
                )
              })}
            </div>
            <button
              className="btn btn-ai"
              style={{ width: "100%", marginTop: "1rem", justifyContent: "center", fontSize: "0.8125rem" }}
              onClick={() => navigate("/predictions")}
            >
              عرض التقرير الذكي الكامل
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
