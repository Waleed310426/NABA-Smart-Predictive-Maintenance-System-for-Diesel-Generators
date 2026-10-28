import { useNavigate } from "react-router-dom"
import { Thermometer, Gauge, Activity, Fuel, Zap, MapPin, Clock, ChevronLeft } from "lucide-react"

const STATUS_CONFIG = {
  0: { label:"سليم",  dotClass:"safe",    border:"rgba(16,185,129,0.2)",  glow:"0 0 20px rgba(16,185,129,0.06)",  accent:"var(--status-safe)",    bar:"linear-gradient(90deg,#10B981,#059669)" },
  1: { label:"تحذير", dotClass:"warning", border:"rgba(245,158,11,0.25)", glow:"0 0 24px rgba(245,158,11,0.08)", accent:"var(--status-warning)", bar:"linear-gradient(90deg,#F59E0B,#D97706)" },
  2: { label:"خطر",   dotClass:"danger",  border:"rgba(239,68,68,0.3)",   glow:"0 0 28px rgba(239,68,68,0.1)",   accent:"var(--status-danger)",  bar:"linear-gradient(90deg,#EF4444,#DC2626)" },
}

function MiniReading({ icon: Icon, label, value, unit, status }) {
  const colors = { safe:"#10B981", warning:"#F59E0B", danger:"#EF4444", normal:"#9CA3AF" }
  const color = colors[status] || colors.normal
  return (
    <div className="flex items-center gap-2">
      <Icon size={13} style={{ color, flexShrink:0 }} />
      <div className="flex-1 min-w-0">
        <p style={{ fontSize:"0.65rem", color:"var(--text-muted)", fontWeight:600 }}>{label}</p>
        <p style={{ fontSize:"0.8rem", color:"var(--text-primary)", fontWeight:700, fontFamily:"monospace" }}>
          {value != null ? `${Number(value).toFixed(1)} ${unit}` : "—"}
        </p>
      </div>
    </div>
  )
}

export default function GeneratorCard({ generator }) {
  const navigate = useNavigate()
  const risk     = generator.latest_prediction?.risk_class ?? 0
  const riskProb = generator.latest_prediction?.risk_probability ?? 0
  const cfg      = STATUS_CONFIG[risk] ?? STATUS_CONFIG[0]
  const latest   = generator.latest_reading

  const ctTemp   = latest?.coolant_temp
  const oilPress = latest?.oil_pressure
  const vib      = latest?.vibration_rms
  const fuel     = latest?.fuel_level_pct

  const tempStatus = !ctTemp   ? "normal" : ctTemp >= 100   ? "danger" : ctTemp >= 90   ? "warning" : "safe"
  const opStatus   = !oilPress ? "normal" : oilPress <= 1.5 ? "danger" : oilPress <= 2.0 ? "warning" : "safe"
  const vibStatus  = !vib      ? "normal" : vib >= 5        ? "danger" : vib >= 3        ? "warning" : "safe"
  const fuelStatus = !fuel     ? "normal" : fuel <= 10      ? "danger" : fuel <= 20      ? "warning" : "safe"

  const lastSeen = latest?.timestamp
    ? new Date(latest.timestamp).toLocaleTimeString("ar-SA", { hour:"2-digit", minute:"2-digit" })
    : "—"

  return (
    <div
      onClick={() => navigate(`/generator/${generator.generator_id}`)}
      className="cursor-pointer group animate-fade-in"
      style={{
        background:"var(--bg-card)", border:`1px solid ${cfg.border}`,
        borderRadius:"var(--radius-lg)", boxShadow:cfg.glow,
        padding:"1.25rem", position:"relative", overflow:"hidden",
        transition:"all var(--transition-med)",
      }}
      onMouseEnter={e => { e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow=cfg.glow.replace("0.06)","0.14)").replace("0.08)","0.15)").replace("0.1)","0.2)") }}
      onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow=cfg.glow }}
    >
      {/* شريط علوي */}
      <div style={{ position:"absolute", top:0, left:0, right:0, height:"3px", background:cfg.bar }} />

      {/* رأس */}
      <div className="flex items-start justify-between mb-4" style={{ marginTop:"0.5rem" }}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`pulse-dot ${cfg.dotClass}`} />
            <h3 className="font-bold truncate" style={{ fontSize:"0.9rem", color:"var(--text-primary)" }}>
              {generator.name}
            </h3>
          </div>
          <div className="flex items-center gap-1">
            <MapPin size={11} style={{ color:"var(--text-muted)" }} />
            <p style={{ fontSize:"0.7rem", color:"var(--text-muted)" }} className="truncate">{generator.location}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0 mr-2">
          <span className={`status-${risk===0?"safe":risk===1?"warning":"danger"}`}>{cfg.label}</span>
          <span style={{ fontSize:"0.68rem", color:"var(--text-muted)", fontFamily:"monospace" }}>{generator.model}</span>
        </div>
      </div>

      {/* شريط الخطر */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span style={{ fontSize:"0.72rem", color:"var(--text-muted)", fontWeight:600 }}>احتمال العطل</span>
          <span style={{ fontSize:"0.9rem", fontWeight:800, fontFamily:"monospace", color:cfg.accent }}>
            {(riskProb * 100).toFixed(1)}%
          </span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width:`${riskProb*100}%`, background:cfg.bar }} />
        </div>
        {generator.latest_prediction?.predicted_cause && risk > 0 && (
          <p className="mt-1.5" style={{ fontSize:"0.72rem", color:cfg.accent }}>
            {generator.latest_prediction.predicted_cause}
          </p>
        )}
      </div>

      {/* قراءات */}
      <div className="grid grid-cols-2 gap-3 p-3 rounded-xl mb-3" style={{ background:"var(--bg-secondary)" }}>
        <MiniReading icon={Thermometer} label="حرارة الرديتر" value={ctTemp}   unit="°C"  status={tempStatus} />
        <MiniReading icon={Gauge}       label="ضغط الزيت"     value={oilPress} unit="بار" status={opStatus}   />
        <MiniReading icon={Activity}    label="اهتزاز RMS"    value={vib}      unit="g"   status={vibStatus}  />
        <MiniReading icon={Fuel}        label="مستوى الوقود"  value={fuel}     unit="%"   status={fuelStatus} />
      </div>

      {/* تذييل */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Clock size={11} style={{ color:"var(--text-muted)" }} />
          <span style={{ fontSize:"0.68rem", color:"var(--text-muted)" }}>آخر قراءة: {lastSeen}</span>
        </div>
        <div className="flex items-center gap-1" style={{ color:cfg.accent, fontSize:"0.75rem", fontWeight:700 }}>
          <span>التفاصيل</span>
          <ChevronLeft size={14} />
        </div>
      </div>
    </div>
  )
}
