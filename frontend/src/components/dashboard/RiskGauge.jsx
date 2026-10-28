import { useMemo } from "react"

/**
 * RiskGauge — مقياس دائري لاحتمال العطل
 * probability: 0.0 → 1.0
 * size: حجم SVG بالبكسل
 */
export default function RiskGauge({ probability = 0, size = 200, showLabel = true }) {
  const pct   = Math.min(Math.max(probability, 0), 1)
  const pct100 = pct * 100

  // الألوان حسب النسبة
  const { color, label, glow } = useMemo(() => {
    if (pct >= 0.7) return { color: "#EF4444", label: "خطر",   glow: "rgba(239,68,68,0.4)"  }
    if (pct >= 0.4) return { color: "#F59E0B", label: "تحذير", glow: "rgba(245,158,11,0.35)" }
    return             { color: "#10B981", label: "سليم",       glow: "rgba(16,185,129,0.3)" }
  }, [pct])

  // حسابات SVG للقوس
  const cx = size / 2
  const cy = size / 2
  const r  = size * 0.38
  const strokeWidth = size * 0.08

  // القوس يبدأ من 135° وينتهي عند 45° (مسافة 270°)
  const startAngle = 135
  const totalAngle = 270
  const endAngle   = startAngle + totalAngle * pct

  const polarToXY = (angle, radius) => {
    const rad = (angle - 90) * (Math.PI / 180)
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    }
  }

  const arcPath = (fromAngle, toAngle) => {
    const s   = polarToXY(fromAngle, r)
    const e   = polarToXY(toAngle, r)
    const big = toAngle - fromAngle > 180 ? 1 : 0
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${big} 1 ${e.x} ${e.y}`
  }

  // نقطة النهاية للمؤشر
  const indicatorEnd = pct > 0 ? polarToXY(endAngle, r) : null

  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <filter id={`glow-${size}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id={`gauge-gradient-${size}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor={pct >= 0.4 ? "#F59E0B" : "#10B981"} />
              <stop offset="100%" stopColor={color} />
            </linearGradient>
          </defs>

          {/* مسار الخلفية */}
          <path
            d={arcPath(startAngle, startAngle + totalAngle)}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* مسار الحالة */}
          {pct > 0.01 && (
            <path
              d={arcPath(startAngle, endAngle)}
              fill="none"
              stroke={`url(#gauge-gradient-${size})`}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              filter={`url(#glow-${size})`}
              style={{ transition: "all 0.8s cubic-bezier(0.4,0,0.2,1)" }}
            />
          )}

          {/* نقطة نهاية */}
          {indicatorEnd && pct > 0.05 && (
            <circle
              cx={indicatorEnd.x}
              cy={indicatorEnd.y}
              r={strokeWidth * 0.6}
              fill={color}
              style={{ filter: `drop-shadow(0 0 6px ${glow})` }}
            />
          )}

          {/* ── عقارب صغيرة (شرطات) ── */}
          {Array.from({ length: 11 }).map((_, i) => {
            const angle  = startAngle + (totalAngle / 10) * i
            const inner  = polarToXY(angle, r - strokeWidth * 0.75)
            const outer  = polarToXY(angle, r - strokeWidth * 0.35)
            const active = i / 10 <= pct
            return (
              <line
                key={i}
                x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
                stroke={active ? color : "rgba(255,255,255,0.08)"}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            )
          })}
        </svg>

        {/* النسبة في المنتصف */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontSize: size * 0.2,
              fontWeight: 900,
              fontFamily: "monospace",
              color,
              lineHeight: 1,
              textShadow: `0 0 20px ${glow}`,
              transition: "color 0.5s ease",
            }}
          >
            {Math.round(pct100)}%
          </span>
          {showLabel && (
            <span
              style={{
                fontSize: size * 0.075,
                fontWeight: 700,
                color: "var(--text-muted)",
                marginTop: 4,
                letterSpacing: "0.05em",
              }}
            >
              احتمال العطل
            </span>
          )}
        </div>
      </div>

      {/* تسمية الحالة */}
      {showLabel && (
        <div
          style={{
            marginTop: "0.5rem",
            padding: "0.25rem 1.25rem",
            borderRadius: "99px",
            background: `${color}18`,
            border: `1px solid ${color}35`,
            fontSize: "0.8rem",
            fontWeight: 800,
            color,
            letterSpacing: "0.04em",
          }}
        >
          {label}
        </div>
      )}
    </div>
  )
}
