import { useState, useEffect, useCallback } from "react"
import { Activity, Wifi, WifiOff, RefreshCw, Thermometer, Gauge, Zap, Battery, Fuel, Play, Square } from "lucide-react"
import { generatorsAPI, simulatorAPI } from "../services/api"

const SENSORS = [
  { key: "coolant_temp",   label: "حرارة سائل التبريد", unit: "°C",   icon: Thermometer, normalMax: 90,   warnMax: 100 },
  { key: "oil_temp",       label: "حرارة الزيت",        unit: "°C",   icon: Thermometer, normalMax: 95,   warnMax: 108 },
  { key: "oil_pressure",   label: "ضغط الزيت",          unit: "bar",  icon: Gauge,       normalMin: 3.0,  warnMin: 2.0 },
  { key: "rpm",            label: "سرعة الدوران RPM",   unit: "rpm",  icon: RefreshCw,   normalMin: 1450, warnMin: 1400 },
  { key: "voltage_v",      label: "الجهد الكهربائي",    unit: "V",    icon: Battery,     normalMin: 220,  warnMin: 205 },
  { key: "fuel_level_pct", label: "مستوى الوقود",       unit: "%",    icon: Fuel,        normalMin: 30,   warnMin: 15 },
  { key: "current_amp",    label: "شدة التيار",         unit: "A",    icon: Zap,         normalMax: 380,  warnMax: 450 },
  { key: "frequency_hz",   label: "التردد الكهربائي",   unit: "Hz",   icon: Activity,    normalMin: 49.5, warnMin: 48.5 },
]

function SensorCard({ sensor, value }) {
  const numericVal = value !== null && value !== undefined ? Number(value) : null
  const status = numericVal === null ? "no-data" :
    sensor.normalMax && numericVal > sensor.warnMax   ? "danger" :
    sensor.normalMax && numericVal > sensor.normalMax ? "warning" :
    sensor.normalMin && numericVal < sensor.warnMin   ? "danger" :
    sensor.normalMin && numericVal < sensor.normalMin ? "warning" :
    "normal"

  const colors = {
    normal:    { bg: "rgba(22,163,74,0.06)",  border: "rgba(22,163,74,0.15)",  text: "var(--status-normal)" },
    warning:   { bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.15)", text: "var(--status-watch)" },
    danger:    { bg: "rgba(220,38,38,0.06)",  border: "rgba(220,38,38,0.15)",  text: "var(--status-danger)" },
    "no-data": { bg: "var(--bg-secondary)",   border: "var(--border-subtle)",  text: "var(--text-muted)" },
  }
  const c = colors[status]
  const Icon = sensor.icon

  return (
    <div
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: "var(--radius-lg)",
        padding: "1rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <Icon size={16} style={{ color: c.text }} />
        <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 600 }}>{sensor.label}</span>
      </div>
      {numericVal !== null ? (
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
          <span className="reading-value" style={{ color: c.text }}>
            {Number.isInteger(numericVal) ? numericVal : numericVal.toFixed(1)}
          </span>
          <span className="reading-unit">{sensor.unit}</span>
        </div>
      ) : (
        <span style={{ fontSize: "0.875rem", color: "var(--text-light)" }}>لا توجد بيانات</span>
      )}
      <div style={{ height: 3, background: "rgba(0,0,0,0.05)", borderRadius: 99, overflow: "hidden" }}>
        {numericVal !== null && (
          <div style={{
            height: "100%",
            borderRadius: 99,
            background: c.text,
            width: `${Math.min(100, Math.max(10, sensor.normalMax ? (numericVal / sensor.normalMax) * 80 : 75))}%`,
          }} />
        )}
      </div>
    </div>
  )
}

export default function Monitoring() {
  const [generators, setGenerators] = useState([])
  const [selectedId, setSelectedId] = useState("")
  const [readings, setReadings]     = useState({})
  const [connected, setConnected]   = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [simRunning, setSimRunning] = useState(false)
  const [loading, setLoading]       = useState(true)

  const loadStatus = useCallback(async (genId) => {
    if (!genId) return
    try {
      const res = await generatorsAPI.getStatus(genId)
      const lr = res.data?.latest_reading
      setReadings(lr || {})
      setConnected(Boolean(lr))
      setLastUpdate(lr?.timestamp ? new Date(lr.timestamp) : new Date())
    } catch {
      setConnected(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      generatorsAPI.getAll().catch(() => ({ data: [] })),
      simulatorAPI.status().catch(() => ({ data: { running: false } })),
    ]).then(([gensRes, simRes]) => {
      if (!active) return
      const list = gensRes.data || []
      setGenerators(list)
      setSimRunning(Boolean(simRes.data?.running))
      if (list.length > 0) {
        const firstId = list[0].generator_id || list[0].id
        setSelectedId(firstId)
        loadStatus(firstId)
      }
      setLoading(false)
    })
    return () => { active = false }
  }, [loadStatus])

  useEffect(() => {
    if (!selectedId) return
    const interval = setInterval(() => loadStatus(selectedId), 5000)
    return () => clearInterval(interval)
  }, [selectedId, loadStatus])

  const toggleSimulator = async () => {
    try {
      if (simRunning) {
        await simulatorAPI.stop()
        setSimRunning(false)
      } else {
        await simulatorAPI.start("normal")
        setSimRunning(true)
        if (selectedId) setTimeout(() => loadStatus(selectedId), 1200)
      }
    } catch {
      // keep state unchanged if request fails
    }
  }

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">المراقبة اللحظية</h1>
          <p className="page-subtitle">
            مصدر البيانات: {connected ? "قاعدة البيانات والمحاكي الحي (Simulation Mode)" : "بانتظار القراءات"} —
            آخر تحديث: {lastUpdate?.toLocaleTimeString("ar") || "—"}
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.625rem", alignItems: "center", flexWrap: "wrap" }}>
          <div className={`badge ${connected ? "badge-normal" : "badge-offline"}`}>
            {connected ? <><Wifi size={12} /> متصل</> : <><WifiOff size={12} /> غير متصل</>}
          </div>
          <button
            className={`btn btn-sm ${simRunning ? "btn-danger" : "btn-primary"}`}
            onClick={toggleSimulator}
          >
            {simRunning ? <><Square size={13} /> إيقاف البث المحاكى</> : <><Play size={13} /> تشغيل البث المحاكى</>}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => loadStatus(selectedId)}>
            <RefreshCw size={14} /> تحديث
          </button>
        </div>
      </div>

      {/* إشعار وضع المحاكاة */}
      <div className="alert-banner info mb-4">
        <Activity size={16} style={{ color: "var(--ai-accent)", flexShrink: 0 }} />
        <div>
          <p style={{ fontSize: "0.8375rem", fontWeight: 700, color: "var(--ai-text)" }}>
            بروتوكول IoT / MQTT (وضع المحاكاة — Simulation Mode)
          </p>
          <p style={{ fontSize: "0.78rem", color: "var(--ai-text)", opacity: 0.8 }}>
            يتم سحب القراءات مباشرة من الخادم وتحديثها كل 5 ثوانٍ. يمكن تفعيل البث المستمر عبر زر المحاكاة أعلاه أو اختبار الحساسات في المختبر الحي.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* قائمة المولدات */}
        <div className="lg:col-span-1 flex flex-col gap-2">
          <p style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.06em", marginBottom: "0.25rem" }}>
            اختر مولداً ({generators.length})
          </p>
          {loading ? (
            <div className="skeleton" style={{ height: 180 }} />
          ) : generators.length === 0 ? (
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>لا توجد مولدات مسجلة</p>
          ) : (
            generators.map(g => {
              const gid = g.generator_id || g.id
              const isSelected = selectedId === gid
              return (
                <button
                  key={gid}
                  onClick={() => { setSelectedId(gid); loadStatus(gid) }}
                  style={{
                    padding: "0.75rem",
                    borderRadius: "var(--radius-md)",
                    border: `1px solid ${isSelected ? "rgba(22,119,255,0.35)" : "var(--border-subtle)"}`,
                    background: isSelected ? "rgba(22,119,255,0.06)" : "var(--bg-card)",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    textAlign: "right",
                    transition: "all 0.15s",
                  }}
                >
                  <p style={{ fontSize: "0.8375rem", fontWeight: 700, color: isSelected ? "var(--primary-action)" : "var(--text-primary)" }}>
                    {g.name}
                  </p>
                  <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{g.model} · {g.location}</p>
                </button>
              )
            })
          )}
        </div>

        {/* بيانات المستشعرات */}
        <div className="lg:col-span-3">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: "0.75rem" }}>
            {SENSORS.map(s => (
              <SensorCard key={s.key} sensor={s} value={readings[s.key] ?? null} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
