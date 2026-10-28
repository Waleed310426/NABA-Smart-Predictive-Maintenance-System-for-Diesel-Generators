import { useState, useEffect } from "react"
import { Activity, Wifi, WifiOff, RefreshCw, Thermometer, Gauge, Zap, Battery, Fuel, Wind, Vibrate } from "lucide-react"
import { generatorsAPI } from "../services/api"

const SENSORS = [
  { key: "temperature",       label: "درجة الحرارة",        unit: "°C",  icon: Thermometer, normalMax: 90,  warnMax: 100 },
  { key: "oil_pressure",      label: "ضغط الزيت",           unit: "bar", icon: Gauge,       normalMin: 3,   warnMin: 2 },
  { key: "rpm",               label: "السرعة RPM",           unit: "rpm", icon: RefreshCw,   normalMin: 1450, warnMin: 1400 },
  { key: "battery_voltage",   label: "فولتية البطارية",     unit: "V",   icon: Battery,     normalMin: 23,  warnMin: 21 },
  { key: "fuel_level",        label: "مستوى الوقود",        unit: "%",   icon: Fuel,        normalMin: 30,  warnMin: 15 },
  { key: "load",              label: "الحمل",                unit: "%",   icon: Zap,         normalMax: 85,  warnMax: 95 },
  { key: "coolant_temp",      label: "حرارة سائل التبريد",  unit: "°C",  icon: Thermometer, normalMax: 85,  warnMax: 95 },
  { key: "frequency",         label: "التردد",               unit: "Hz",  icon: Activity,    normalMin: 49,  warnMin: 48 },
]

function SensorCard({ sensor, value }) {
  const status = value === null ? "no-data" :
    sensor.normalMax && value > sensor.warnMax   ? "danger" :
    sensor.normalMax && value > sensor.normalMax ? "warning" :
    sensor.normalMin && value < sensor.warnMin   ? "danger" :
    sensor.normalMin && value < sensor.normalMin ? "warning" :
    "normal"

  const colors = {
    normal:  { bg: "rgba(22,163,74,0.06)",  border: "rgba(22,163,74,0.15)",  text: "var(--status-normal)" },
    warning: { bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.15)", text: "var(--status-watch)" },
    danger:  { bg: "rgba(220,38,38,0.06)",  border: "rgba(220,38,38,0.15)",  text: "var(--status-danger)" },
    "no-data": { bg: "var(--bg-secondary)", border: "var(--border-subtle)",  text: "var(--text-muted)" },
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
      {value !== null ? (
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
          <span className="reading-value" style={{ color: c.text }}>{value}</span>
          <span className="reading-unit">{sensor.unit}</span>
        </div>
      ) : (
        <span style={{ fontSize: "0.875rem", color: "var(--text-light)" }}>لا توجد بيانات</span>
      )}
      <div style={{ height: 3, background: "rgba(0,0,0,0.05)", borderRadius: 99, overflow: "hidden" }}>
        {value !== null && (
          <div style={{
            height: "100%",
            borderRadius: 99,
            background: c.text,
            width: `${Math.min(100, sensor.normalMax ? (value / sensor.normalMax) * 100 : 70)}%`,
          }} />
        )}
      </div>
    </div>
  )
}

export default function Monitoring() {
  const [generators, setGenerators] = useState([])
  const [selected, setSelected] = useState(null)
  const [readings, setReadings] = useState({})
  const [connected, setConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)

  useEffect(() => {
    // محاكاة بيانات تجريبية
    const demo = [
      { id: 1, name: "مولد A1", model: "1104A-44G", status: "normal" },
      { id: 2, name: "مولد B2", model: "1106A-70G", status: "watch" },
      { id: 3, name: "مولد C3", model: "2206C-E13", status: "danger" },
    ]
    setGenerators(demo)
    setSelected(demo[0])
    simulateReadings(demo[0])
  }, [])

  const simulateReadings = (gen) => {
    const base = {
      temperature:     gen.status === "danger" ? 105 : gen.status === "watch" ? 94 : 82,
      oil_pressure:    gen.status === "danger" ? 1.8 : gen.status === "watch" ? 2.5 : 4.2,
      rpm:             1500,
      battery_voltage: 24.6,
      fuel_level:      gen.status === "watch" ? 22 : 65,
      load:            gen.status === "danger" ? 93 : 72,
      coolant_temp:    gen.status === "danger" ? 98 : 78,
      frequency:       50.0,
    }
    setReadings(base)
    setLastUpdate(new Date())
    setConnected(gen.status !== "offline")
  }

  const refresh = () => selected && simulateReadings(selected)

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">المراقبة اللحظية</h1>
          <p className="page-subtitle">
            مصدر البيانات: {connected ? "محاكاة (Simulation Mode)" : "غير متصل"} —
            آخر تحديث: {lastUpdate?.toLocaleTimeString("ar") || "—"}
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.625rem", alignItems: "center" }}>
          <div className={`badge ${connected ? "badge-normal" : "badge-offline"}`}>
            {connected ? <><Wifi size={12} /> متصل</> : <><WifiOff size={12} /> غير متصل</>}
          </div>
          <button className="btn btn-secondary btn-sm" onClick={refresh}>
            <RefreshCw size={14} /> تحديث
          </button>
        </div>
      </div>

      {/* إشعار وضع المحاكاة */}
      <div className="alert-banner info mb-4">
        <Activity size={16} style={{ color: "var(--ai-accent)", flexShrink: 0 }} />
        <div>
          <p style={{ fontSize: "0.8375rem", fontWeight: 700, color: "var(--ai-text)" }}>وضع المحاكاة (Simulation Mode)</p>
          <p style={{ fontSize: "0.78rem", color: "var(--ai-text)", opacity: 0.8 }}>
            البيانات المعروضة هي بيانات محاكاة للاختبار. لتفعيل البيانات الحقيقية، قم بتوصيل أجهزة الاستشعار عبر MQTT.
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "1rem" }}>
        {/* قائمة المولدات */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <p style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "0.25rem" }}>
            اختر مولداً
          </p>
          {generators.map(g => (
            <button
              key={g.id}
              onClick={() => { setSelected(g); simulateReadings(g) }}
              style={{
                padding: "0.75rem",
                borderRadius: "var(--radius-md)",
                border: `1px solid ${selected?.id === g.id ? "rgba(22,119,255,0.3)" : "var(--border-subtle)"}`,
                background: selected?.id === g.id ? "rgba(22,119,255,0.06)" : "#fff",
                cursor: "pointer",
                fontFamily: "inherit",
                textAlign: "right",
                transition: "all 0.15s",
              }}
            >
              <p style={{ fontSize: "0.8375rem", fontWeight: 700, color: selected?.id === g.id ? "var(--primary-action)" : "var(--text-primary)" }}>
                {g.name}
              </p>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{g.model}</p>
            </button>
          ))}
        </div>

        {/* بيانات المستشعرات */}
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.75rem" }}>
            {SENSORS.map(s => (
              <SensorCard key={s.key} sensor={s} value={readings[s.key] ?? null} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
