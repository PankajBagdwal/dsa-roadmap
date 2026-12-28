import { useMemo } from 'react'

// Minimalist chronometer-grade radial progress gauge:
// Static hairline dial ticks, crisp single primary arc (completed + subtle in-progress tail),
// and muted proportional ring — zero spinning, zero neon, executive-grade restraint.
export function SentimentChart({ stats }) {
  const total = Math.max(1, stats.total || 1)
  const completedRatio = Math.min(1, Math.max(0, (stats.completed || 0) / total))
  const inProgressRatio = Math.min(
    1 - completedRatio,
    Math.max(0, (stats.inProgress || 0) / total)
  )

  const radius = 37
  const circ = 2 * Math.PI * radius
  const completedLen = circ * completedRatio
  const inProgressLen = circ * inProgressRatio

  // Endpoint indicator dot on the tip of the active arc (only shown when progress > 0)
  const tipAngleDeg = (completedRatio * 360) - 90
  const tipRad = (tipAngleDeg * Math.PI) / 180
  const tipX = 48 + radius * Math.cos(tipRad)
  const tipY = 48 + radius * Math.sin(tipRad)

  // Clean architectural 60-tick precision dial
  const dialTicks = useMemo(() => {
    return Array.from({ length: 60 }).map((_, i) => {
      const deg = i * 6
      const major = i % 15 === 0
      const mid = i % 5 === 0 && !major
      const rad = ((deg - 90) * Math.PI) / 180
      const rOuter = 45
      const rInner = major ? 41.2 : mid ? 42.4 : 43.3
      return {
        x1: 48 + rOuter * Math.cos(rad),
        y1: 48 + rOuter * Math.sin(rad),
        x2: 48 + rInner * Math.cos(rad),
        y2: 48 + rInner * Math.sin(rad),
        major,
        mid,
      }
    })
  }, [])

  return (
    <svg
      viewBox="0 0 96 96"
      className="w-[78px] h-[78px] shrink-0"
      aria-label={`Completion dial: ${stats.pct ?? 0}%`}
    >
      {/* Precision hairline dial */}
      {dialTicks.map((t, i) => (
        <line
          key={i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke={
            t.major
              ? 'rgba(214, 224, 226, 0.34)'
              : t.mid
                ? 'rgba(176, 192, 196, 0.18)'
                : 'rgba(148, 166, 170, 0.09)'
          }
          strokeWidth={t.major ? 1 : 0.7}
        />
      ))}

      {/* Subtle base ring track */}
      <circle
        cx="48"
        cy="48"
        r={radius}
        fill="none"
        stroke="rgba(255, 255, 255, 0.075)"
        strokeWidth="3.2"
      />

      {/* In-progress segment (muted slate-teal) */}
      {inProgressRatio > 0 && (
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="#4C8B8C"
          strokeWidth="3.2"
          strokeDasharray={`${inProgressLen} ${circ}`}
          strokeDashoffset={-completedLen}
          transform="rotate(-90 48 48)"
          style={{ transition: 'stroke-dasharray 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      )}

      {/* Completed primary arc (refined warm ivory -> brushed sage) */}
      {completedRatio > 0 && (
        <>
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="#DFD4B8"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray={`${completedLen} ${circ}`}
            transform="rotate(-90 48 48)"
            style={{ transition: 'stroke-dasharray 500ms cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
          <circle
            cx={tipX}
            cy={tipY}
            r="2.4"
            fill="#F7F2E6"
          />
        </>
      )}

      {/* Inner hairline framing ring */}
      <circle
        cx="48"
        cy="48"
        r="29"
        fill="none"
        stroke="rgba(255, 255, 255, 0.045)"
        strokeWidth="0.75"
      />

      {/* Subtle precision center cross */}
      <g stroke="rgba(255, 255, 255, 0.06)" strokeWidth="0.6">
        <line x1="48" y1="31" x2="48" y2="34" />
        <line x1="48" y1="62" x2="48" y2="65" />
        <line x1="31" y1="48" x2="34" y2="48" />
        <line x1="62" y1="48" x2="65" y2="48" />
      </g>

      {/* Center ratio readout */}
      <text
        x="48"
        y="44"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#EEF2F3"
        fontSize="13.5"
        fontWeight="500"
        style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}
      >
        {stats.pct ?? 0}%
      </text>
      <text
        x="48"
        y="59.5"
        textAnchor="middle"
        fill="#77878B"
        fontSize="5.8"
        fontWeight="500"
        style={{ letterSpacing: '0.14em' }}
      >
        SOLVED
      </text>
    </svg>
  )
}
