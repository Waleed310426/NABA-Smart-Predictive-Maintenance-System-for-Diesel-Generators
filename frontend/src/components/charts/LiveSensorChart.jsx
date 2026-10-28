import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, AreaChart
} from "recharts"
import { useMemo } from "react"

// ──────────────────────────────────────────
// إعداد الحساسات
// ──────────────────────────────────────────
const SENSOR_CONFIG = {
  coolant_temp: {
    label:    "حرارة الرديتر",
    unit:     "°C",
    color:    "#F59E0B",
    warn:     90,
    critical: 100,
    domain:   [40, 120],
    gradient: ["#F59E0B", "#D97706"],
  },
  oil_temp: {
    label:    "حرارة الزيت",
    unit:     "°C",
    color:    "#F97316",
    warn:     120,
    critical: 130,
    domain:   [60, 150],
    gradient: ["#F97316", "#EA580C"],
  },
  oil_pressure: {
    label:    "ضغط الزيت",
    unit:     "بار",
    color:    "#3B82F6",
    warn:     2.0,
    critical: 1.5,
    domain:   [0, 6],
    gradient: ["#3B82F6", "#2563EB"],
    inversed: true,   // أقل = خطر
  },
  vibration_rms: {
    label:    "اهتزاز RMS",
    unit:     "g",
    color:    "#8B5CF6",
    warn:     3.0,
    critical: 5.0,
    domain:   [0, 8],
    gradient: ["#8B5CF6", "#7C3AED"],
  },
  fuel_level_pct: {
    label:    "مستوى الوقود",
    unit:     "%",
    color:    "#10B981",
    warn:     20,
    critical: 10,
    domain:   [0, 100],
    gradient: ["#10B981", "#059669"],
    inversed: true,
  },
  current_amp: {
    label:    "شدة التيار",
    unit:     "A",
    color:    "#06B6D4",
    warn:     100,
    critical: 120,
    domain:   [0, 150],
    gradient: ["#06B6D4", "#0891B2"],
  },
}

// ──────────────────────────────────────────
// Tooltip مخصص بالعربية
// ──────────────────────────────────────────
function CustomTooltip({ active, payload, label, sensor }) {
  if (!active || !payload?.length) return null
  const cfg = SENSOR_CONFIG[sensor]
  const val = payload[0]?.value

  return (
    <div
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-normal)",
        borderRadius: "var(--radius-md)",
        padding: "0.75rem 1rem",
        fontSize: "0.8rem",
        boxShadow: "var(--shadow-elevated)",
        direction: "rtl",
      }}
    >
      <p style={{ color: "var(--text-muted)", marginBottom: "0.25rem" }}>{label}</p>
      <p style={{ color: cfg?.color || "#fff", fontWeight: 700, fontFamily: "monospace" }}>
        {Number(val).toFixed(2)} {cfg?.unit}
      </p>
    </div>
  )
}

// ──────────────────────────────────────────
// المكوّن الرئيسي
// ──────────────────────────────────────────
export default function LiveSensorChart({
  data = [],          // مصفوفة القراءات [{timestamp, value}]
  sensor = "coolant_temp",
  height = 220,
  showGrid = true,
  showArea = true,
  compact = false,
}) {
  const cfg = SENSOR_CONFIG[sensor] || {
    label: sensor, unit: "", color: "#9CA3AF", domain: ["auto", "auto"],
  }

  // تنسيق البيانات للرسم
  const chartData = useMemo(() => {
    return data.slice(-60).map((point, idx) => ({
      idx,
      time: point.timestamp
        ? new Date(point.timestamp).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
        : idx,
      value: Number(point[sensor] ?? point.value ?? 0),
    }))
  }, [data, sensor])

  // القيمة الحالية
  const currentVal = chartData.at(-1)?.value ?? 0

  // حالة القيمة الحالية
  const isInversed = cfg.inversed
  const isDanger  = isInversed ? currentVal <= cfg.critical : currentVal >= cfg.critical
  const isWarning = isInversed ? currentVal <= cfg.warn    : currentVal >= cfg.warn

  const statusColor = isDanger ? "#EF4444" : isWarning ? "#F59E0B" : cfg.color

  if (!compact) {
    return (
      <div
        className="animate-fade-in"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-lg)",
          padding: "1.25rem",
        }}
      >
        {/* رأس */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "99px",
                background: statusColor,
                boxShadow: `0 0 8px ${statusColor}`,
                flexShrink: 0,
              }}
            />
            <span style={{ fontWeight: 700, color: "var(--text-primary)", fontSize: "0.875rem" }}>
              {cfg.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              style={{
                fontFamily: "monospace",
                fontSize: "1.4rem",
                fontWeight: 900,
                color: statusColor,
                transition: "color 0.3s",
              }}
            >
              {currentVal.toFixed(1)}
            </span>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>
              {cfg.unit}
            </span>
          </div>
        </div>

        {/* الرسم البياني */}
        <ChartContent
          chartData={chartData}
          sensor={sensor}
          cfg={cfg}
          height={height}
          showGrid={showGrid}
          showArea={showArea}
          statusColor={statusColor}
        />
      </div>
    )
  }

  // الوضع المدمج (compact)
  return (
    <ChartContent
      chartData={chartData}
      sensor={sensor}
      cfg={cfg}
      height={height}
      showGrid={false}
      showArea={showArea}
      statusColor={statusColor}
    />
  )
}

function ChartContent({ chartData, sensor, cfg, height, showGrid, showArea, statusColor }) {
  const gradientId = `grad-${sensor}`

  return (
    <ResponsiveContainer width="100%" height={height}>
      {showArea ? (
        <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={statusColor} stopOpacity={0.25} />
              <stop offset="100%" stopColor={statusColor} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
          )}
          <XAxis
            dataKey="time"
            tick={{ fill: "var(--text-muted)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={cfg.domain || ["auto", "auto"]}
            tick={{ fill: "var(--text-muted)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={35}
          />
          <Tooltip content={<CustomTooltip sensor={sensor} />} />

          {/* خط التحذير */}
          {cfg.warn && (
            <ReferenceLine
              y={cfg.warn}
              stroke="#F59E0B"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
              strokeWidth={1}
            />
          )}
          {/* خط الخطر */}
          {cfg.critical && (
            <ReferenceLine
              y={cfg.critical}
              stroke="#EF4444"
              strokeDasharray="4 4"
              strokeOpacity={0.6}
              strokeWidth={1}
            />
          )}

          <Area
            type="monotone"
            dataKey="value"
            stroke={statusColor}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: 4, fill: statusColor, stroke: "var(--bg-card)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      ) : (
        <LineChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />}
          <XAxis dataKey="time" tick={{ fill:"var(--text-muted)", fontSize:10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
          <YAxis domain={cfg.domain} tick={{ fill:"var(--text-muted)", fontSize:10 }} axisLine={false} tickLine={false} width={35} />
          <Tooltip content={<CustomTooltip sensor={sensor} />} />
          <Line type="monotone" dataKey="value" stroke={statusColor} strokeWidth={2} dot={false} activeDot={{ r:4 }} isAnimationActive={false} />
        </LineChart>
      )}
    </ResponsiveContainer>
  )
}
