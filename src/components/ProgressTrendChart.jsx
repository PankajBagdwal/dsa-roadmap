import { useMemo, useState } from 'react'
import { DSA_CATEGORIES, getCategoryStats } from '../data/dsaData'

function formatDayKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatShortLabel(date) {
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

// Smooth cubic spline path through SVG points (monotone-safe horizontal control handles)
function buildSmoothPath(pts) {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i]
    const p1 = pts[i + 1]
    const cx = ((p0.x + p1.x) * 0.5).toFixed(2)
    d += ` C ${cx} ${p0.y.toFixed(2)}, ${cx} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`
  }
  return d
}

// Executive-grade compact progress graph placed directly above Learning Progress.
// Mode 1 ("14d"): Cumulative solved curve from real completion timestamps in localStorage.
// Mode 2 ("Topics"): Architectural 18-topic completion bar comparison.
export function ProgressTrendChart({
  isJarvis,
  category,
  progressMap,
  historyMap,
  stats,
  onSelectCategory,
}) {
  const [chartTab, setChartTab] = useState('14d') // '14d' | 'topics'
  const [hoverIdx, setHoverIdx] = useState(null)

  // Build 14-day cumulative series from real completion dates (filtered to active topic or all)
  const daySeries = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayKey = formatDayKey(today)

    const allowedIds = isJarvis
      ? null
      : new Set(category.questions.map((q) => q.id))

    // Bucket completed question dates
    const dateCounts = {}
    let totalCompletedInScope = 0
    for (const [qId, st] of Object.entries(progressMap)) {
      if (st !== 'completed') continue
      if (allowedIds && !allowedIds.has(qId)) continue
      totalCompletedInScope++
      const dayKey = historyMap?.[qId] || todayKey
      dateCounts[dayKey] = (dateCounts[dayKey] || 0) + 1
    }

    const days = []
    for (let offset = 13; offset >= 0; offset--) {
      const dt = new Date(today)
      dt.setDate(today.getDate() - offset)
      const key = formatDayKey(dt)
      days.push({ key, label: offset === 0 ? 'Today' : formatShortLabel(dt), added: dateCounts[key] || 0 })
    }

    // Count anything completed before the 14-day window as baseline
    const firstKey = days[0].key
    let baseline = 0
    for (const [k, count] of Object.entries(dateCounts)) {
      if (k < firstKey) baseline += count
    }

    let running = baseline
    const series = days.map((d) => {
      running += d.added
      return { ...d, total: running }
    })

    // Ensure final point matches live totalCompletedInScope cleanly
    if (series.length > 0 && series[series.length - 1].total < totalCompletedInScope) {
      series[series.length - 1].total = totalCompletedInScope
    }
    return series
  }, [isJarvis, category, progressMap, historyMap])

  // Build 18-topic completion snapshot
  const topicSeries = useMemo(() => {
    return DSA_CATEGORIES.map((cat) => {
      const s = getCategoryStats(cat, progressMap)
      return {
        id: cat.id,
        name: cat.name,
        short: cat.shortName,
        completed: s.completed,
        total: s.total,
        pct: s.pct,
      }
    })
  }, [progressMap])

  // SVG dimensions
  const W = 380
  const H = 56
  const padL = 6
  const padR = 6
  const padT = 8
  const padB = 6
  const plotW = W - padL - padR
  const plotH = H - padT - padB

  const maxVal = Math.max(4, ...daySeries.map((d) => d.total))
  const points = daySeries.map((d, i) => ({
    x: padL + (i / (daySeries.length - 1)) * plotW,
    y: padT + plotH - (d.total / maxVal) * plotH,
    ...d,
  }))
  const linePath = buildSmoothPath(points)
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${(padT + plotH).toFixed(2)} L ${points[0].x.toFixed(2)} ${(padT + plotH).toFixed(2)} Z`
      : ''

  const activePoint =
    hoverIdx !== null && chartTab === '14d' ? points[hoverIdx] : points[points.length - 1]
  const activeTopic =
    hoverIdx !== null && chartTab === 'topics' ? topicSeries[hoverIdx] : null

  return (
    <div
      className="rounded-[14px] px-4 py-2.5 mt-2 shrink-0 border border-white/[0.08]"
      style={{
        background: 'linear-gradient(180deg, #0D1215 0%, #090C0F 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.055), 0 8px 20px rgba(0, 0, 0, 0.3)',
      }}
      onMouseLeave={() => setHoverIdx(null)}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-[11px] font-medium tracking-[0.015em] text-[#C6D0D2] shrink-0">
            Progress Trend
          </span>
          <span className="text-[10px] text-[#7D8C90] truncate tabular-nums">
            {chartTab === '14d' && activePoint
              ? `${activePoint.label}: ${activePoint.total} solved`
              : activeTopic
                ? `${activeTopic.short}: ${activeTopic.completed}/${activeTopic.total} (${activeTopic.pct}%)`
                : `Across 18 topics (${stats.pct}%)`}
          </span>
        </div>

        {/* Minimalist Mode Toggle */}
        <div className="inline-flex items-center p-[1.5px] rounded-[6px] bg-white/[0.04] border border-white/[0.07] shrink-0">
          {[
            { id: '14d', label: '14d' },
            { id: 'topics', label: 'Topics' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setChartTab(tab.id)
                setHoverIdx(null)
              }}
              className={[
                'px-1.5 py-[2px] rounded-[4px] text-[9px] font-medium leading-none transition-colors cursor-pointer',
                chartTab === tab.id
                  ? 'bg-[#1D2629] text-[#EAE4D4]'
                  : 'text-[#738388] hover:text-[#BCC8CA]',
              ].join(' ')}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas */}
      {chartTab === '14d' ? (
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-[50px] overflow-visible"
            aria-label="14-day cumulative solved progress graph"
          >
            <defs>
              <linearGradient id="trendAreaFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#DFD4B8" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#DFD4B8" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Hairline Horizontal Gridlines */}
            {[0, 0.5, 1].map((lvl) => {
              const gy = padT + plotH * (1 - lvl)
              return (
                <line
                  key={lvl}
                  x1={padL}
                  x2={W - padR}
                  y1={gy}
                  y2={gy}
                  stroke="rgba(255, 255, 255, 0.06)"
                  strokeWidth="0.7"
                  strokeDasharray={lvl === 0 ? undefined : '2.5 3.5'}
                />
              )
            })}

            {/* Area Fill + Smooth Line */}
            {areaPath && <path d={areaPath} fill="url(#trendAreaFill)" />}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="#DFD4B8"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}

            {/* Vertical Hover Crosshair & Active Point */}
            {activePoint && (
              <g>
                {hoverIdx !== null && (
                  <line
                    x1={activePoint.x}
                    x2={activePoint.x}
                    y1={padT}
                    y2={padT + plotH}
                    stroke="rgba(223, 212, 184, 0.28)"
                    strokeWidth="0.8"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="4.2"
                  fill="rgba(223, 212, 184, 0.16)"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="2.2"
                  fill="#F7F1E2"
                />
              </g>
            )}

            {/* Invisible Hit Targets for Crisp Hover */}
            {points.map((p, i) => (
              <rect
                key={p.key}
                x={p.x - plotW / (points.length * 2)}
                y={0}
                width={plotW / points.length}
                height={H}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
                className="cursor-crosshair"
              />
            ))}
          </svg>

          {/* Clean X-Axis Micro Labels */}
          <div className="flex items-center justify-between text-[8.5px] text-[#66757A] mt-[2px] tabular-nums leading-none">
            <span>{daySeries[0]?.label}</span>
            <span>{daySeries[Math.floor(daySeries.length / 2)]?.label}</span>
            <span>Today</span>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-end gap-[4px] h-[50px] pt-1 border-b border-white/[0.06]">
            {topicSeries.map((t, i) => {
              const isCurrent = !isJarvis && t.id === category.id
              const barPct = t.pct > 0 ? Math.max(10, t.pct) : 4
              return (
                <button
                  key={t.id}
                  type="button"
                  title={`${t.name}: ${t.completed}/${t.total} (${t.pct}%)`}
                  onMouseEnter={() => setHoverIdx(i)}
                  onClick={() => onSelectCategory?.(t.id)}
                  className="flex-1 h-full flex items-end cursor-pointer group"
                >
                  <span
                    className="w-full rounded-t-[2px] transition-all duration-200"
                    style={{
                      height: `${barPct}%`,
                      backgroundColor:
                        hoverIdx === i
                          ? '#F0E6CC'
                          : isCurrent
                            ? '#DFD4B8'
                            : t.pct > 0
                              ? '#5B9A84'
                              : 'rgba(255, 255, 255, 0.09)',
                    }}
                  />
                </button>
              )
            })}
          </div>
          <div className="flex items-center justify-between text-[8.5px] text-[#66757A] mt-[3px] leading-none">
            <span>Basics</span>
            <span>18 DSA Topics</span>
            <span>Maths</span>
          </div>
        </div>
      )}
    </div>
  )
}
