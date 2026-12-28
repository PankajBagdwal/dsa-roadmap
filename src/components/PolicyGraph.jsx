import { useMemo } from 'react'
import { DSA_CATEGORIES, getCategoryStats, getGlobalStats, getStatus } from '../data/dsaData'
import { EntityNode } from './EntityNode'
import { MicIcon, VolumeIcon } from './Icons'
import { JarvisCore } from './JarvisCore'
import { StatCard } from './StatCard'

// Spread all 18 categories gracefully from y=10.2% to y=92.8% (all fit cleanly at 1440x900!)
const CAT_Y_MIN = 10.2
const CAT_Y_MAX = 92.8
const CAT_POSITIONS = DSA_CATEGORIES.map((cat, idx) => {
  const frac = idx / Math.max(1, DSA_CATEGORIES.length - 1)
  // Slight organic outward bow in the middle matching the curved relationship graph aesthetic
  const bow = Math.sin(frac * Math.PI) * 2.2
  return {
    id: cat.id,
    leftPct: 26.2 + bow,
    rightPct: 26.2 + bow + 20.42, // 196px / 960px = 20.42%
    yCenter: CAT_Y_MIN + frac * (CAT_Y_MAX - CAT_Y_MIN),
  }
})

const DOT_PALETTE = {
  not_started: {
    bg: 'radial-gradient(circle at 35% 35%, #E3ECEF 0%, #7C8B91 55%, #444F54 100%)',
    shadow: '0 0 5px rgba(130, 148, 156, 0.35)',
  },
  in_progress: {
    bg: 'radial-gradient(circle at 35% 35%, #D9FFFC 0%, #4BC2BD 55%, #236B68 100%)',
    shadow: '0 0 7px 1px rgba(75, 194, 189, 0.65)',
  },
  completed: {
    bg: 'radial-gradient(circle at 35% 35%, #E2FFF0 0%, #51B983 55%, #246846 100%)',
    shadow: '0 0 7px 1px rgba(81, 185, 131, 0.68)',
  },
}

export function PolicyGraph({
  expanded = false,
  selectedCategoryId,
  onSelectCategory,
  selectedQuestionId,
  onSelectQuestion,
  onSelectRootNode,
  progressMap,
  onCycleQuestionStatus,
  voiceState = 'idle',
  wakeArmed = false,
  speechBlocked = false,
  voiceSupported = true,
  voiceMuted = false,
  onToggleVoice,
  onToggleMute,
  zoom = 1,
  viewMode = 'network',
  sortMode = 'default',
  filterStatus = 'all',
  filterDifficulty = 'all',
}) {
  const jarvisCx = expanded ? 13.8 : 50
  const jarvisCy = 51.5

  const globalStats = useMemo(() => getGlobalStats(progressMap), [progressMap])

  const selectedCategory = useMemo(
    () => DSA_CATEGORIES.find((c) => c.id === selectedCategoryId) || null,
    [selectedCategoryId]
  )

  const selectedCatPos = useMemo(
    () =>
      selectedCategory
        ? CAT_POSITIONS.find((p) => p.id === selectedCategory.id) || null
        : null,
    [selectedCategory]
  )

  // Layout expanded questions of the active category along a clean curved fanning arc
  const expandedQuestions = useMemo(() => {
    if (!expanded || !selectedCategory) return []
    let ordered = [...selectedCategory.questions]
    if (sortMode === 'diff-asc') {
      const rank = { Easy: 0, Medium: 1, Hard: 2 }
      ordered.sort((a, b) => rank[a.difficulty] - rank[b.difficulty])
    } else if (sortMode === 'diff-desc') {
      const rank = { Hard: 0, Medium: 1, Easy: 2 }
      ordered.sort((a, b) => rank[a.difficulty] - rank[b.difficulty])
    } else if (sortMode === 'name-asc') {
      ordered.sort((a, b) => a.name.localeCompare(b.name))
    } else if (sortMode === 'status') {
      const rank = { in_progress: 0, not_started: 1, completed: 2 }
      ordered.sort(
        (a, b) =>
          rank[getStatus(progressMap, a.id)] - rank[getStatus(progressMap, b.id)]
      )
    }

    const n = ordered.length
    const compact = n >= 18
    const ySpanTop = n <= 5 ? 36 : n <= 10 ? 25 : n <= 16 ? 15.5 : 10.6
    const ySpanBot = n <= 5 ? 67 : n <= 10 ? 78 : n <= 16 ? 87.5 : 92.6

    return ordered.map((q, idx) => {
      const frac = n === 1 ? 0.5 : idx / (n - 1)
      const y = ySpanTop + frac * (ySpanBot - ySpanTop)
      // Arc curves gracefully rightward in the center matching the reference dashboard fan
      const arcBow = Math.sin(frac * Math.PI) * (n > 8 ? 11.5 : 5.5)
      const x = viewMode === 'hierarchy' ? 66.5 : 60.5 + arcBow
      const status = getStatus(progressMap, q.id)
      const matchStatus = filterStatus === 'all' || status === filterStatus
      const matchDiff = filterDifficulty === 'all' || q.difficulty === filterDifficulty
      return {
        ...q,
        x,
        y,
        status,
        compact,
        dimmed: !(matchStatus && matchDiff),
      }
    })
  }, [selectedCategory, sortMode, filterStatus, filterDifficulty, viewMode, progressMap])

  const makeJarvisCurve = (pos) => {
    const x1 = (jarvisCx + 8.6) * 9.6
    const y1 = jarvisCy * 9
    const x2 = pos.leftPct * 9.6
    const y2 = pos.yCenter * 9
    if (viewMode === 'hierarchy') {
      const midX = x1 + (x2 - x1) * 0.45
      return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`
    }
    const dx = x2 - x1
    return `M ${x1} ${y1} C ${x1 + dx * 0.44} ${y1}, ${x1 + dx * 0.52} ${y2}, ${x2} ${y2}`
  }

  const makeQuestionCurve = (q) => {
    const x1 = selectedCatPos.rightPct * 9.6
    const y1 = selectedCatPos.yCenter * 9
    const x2 = q.x * 9.6
    const y2 = q.y * 9
    const dy = y2 - y1
    const absDy = Math.abs(dy)

    if (viewMode === 'hierarchy') {
      const busX = x1 + 66
      return `M ${x1} ${y1} L ${busX} ${y1} L ${busX} ${y2} L ${x2} ${y2}`
    }

    const c1x = x1 + 42 + absDy * 0.04
    const c1y = y1 + dy * 0.06
    const c2x = x2 - 72 - absDy * 0.05
    const c2y = y2 - dy * 0.04
    return `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        transform: `scale(${zoom})`,
        transformOrigin: '45% 51%',
        transition: 'transform 200ms ease-out',
      }}
    >
      {/* Ambient Radial Aura behind the selected category branch exit */}
      {expanded && selectedCatPos && (
        <div
          className="pointer-events-none absolute rounded-full transition-all duration-300"
          style={{
            left: `${selectedCatPos.rightPct}%`,
            top: `${selectedCatPos.yCenter}%`,
            width: '180px',
            height: '96px',
            transform: 'translate(-20%, -50%)',
            background:
              'radial-gradient(ellipse at 25% 50%, rgba(226, 209, 168, 0.24) 0%, rgba(132, 162, 152, 0.07) 48%, transparent 76%)',
            filter: 'blur(8px)',
          }}
        />
      )}

      {/* Full-Canvas SVG Graph Curves */}
      <svg
        viewBox="0 0 960 900"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="leftActiveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#46CEFF" stopOpacity="0.9" />
            <stop offset="48%" stopColor="#9ED9DF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#F0E1BE" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id="branchWarmGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#F0E0BC" stopOpacity="0.92" />
            <stop offset="30%" stopColor="#C8D3CA" stopOpacity="0.68" />
            <stop offset="76%" stopColor="#A5BABA" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#EADAB4" stopOpacity="0.88" />
          </linearGradient>

          <linearGradient id="branchCoolGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#E6D6AE" stopOpacity="0.78" />
            <stop offset="35%" stopColor="#7EA8AC" stopOpacity="0.52" />
            <stop offset="80%" stopColor="#9AB8B8" stopOpacity="0.56" />
            <stop offset="100%" stopColor="#DFD4B8" stopOpacity="0.82" />
          </linearGradient>

          <radialGradient id="fanSourceGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5E6C4" stopOpacity="0.86" />
            <stop offset="35%" stopColor="#C9B489" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <filter id="softLineGlow" x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Tier 1 -> Tier 2: JARVIS -> All 18 DSA Categories (only visible once JARVIS is clicked!) */}
        {expanded &&
          CAT_POSITIONS.map((pos, idx) => {
            const isSelected = selectedCategory && pos.id === selectedCategory.id
            return (
              <path
                key={`cat-line-${pos.id}`}
                d={makeJarvisCurve(pos)}
                fill="none"
                stroke={isSelected ? 'url(#leftActiveGrad)' : 'rgba(116, 144, 150, 0.28)'}
                strokeWidth={isSelected ? 1.55 : 0.85}
                className="branch-draw-anim"
                style={{ animationDelay: `${Math.min(idx * 16, 260)}ms` }}
                filter={isSelected ? 'url(#softLineGlow)' : undefined}
              />
            )
          })}

        {/* Tier 2 -> Tier 3: Selected Category -> Expanding Question Nodes (animated outward!) */}
        {expanded &&
          selectedCategory &&
          expandedQuestions.map((q, idx) => {
            const isQSelected = q.id === selectedQuestionId
            const stroke = isQSelected
              ? '#F0DFBA'
              : q.status === 'completed'
                ? 'rgba(81, 185, 131, 0.72)'
                : q.status === 'in_progress'
                  ? 'rgba(75, 194, 189, 0.72)'
                  : idx % 2 === 0
                    ? 'url(#branchWarmGrad)'
                    : 'url(#branchCoolGrad)'
            return (
              <path
                key={`${selectedCategory.id}-${q.id}`}
                d={makeQuestionCurve(q)}
                fill="none"
                stroke={stroke}
                strokeWidth={isQSelected ? 1.75 : q.compact ? 0.82 : 1.05}
                opacity={isQSelected ? 1 : q.dimmed ? 0.14 : 0.86}
                className="branch-draw-anim"
                style={{ animationDelay: `${Math.min(idx * 14, 240)}ms` }}
                filter={isQSelected ? 'url(#softLineGlow)' : undefined}
              />
            )
          })}

        {expanded && selectedCatPos && (
          <ellipse
            cx={selectedCatPos.rightPct * 9.6 + 5}
            cy={selectedCatPos.yCenter * 9}
            rx={26}
            ry={10}
            fill="url(#fanSourceGlow)"
          />
        )}
      </svg>

      {/* Tier 1: Floating JARVIS Morphing 3D WebGL Neural Core (centered when collapsed, glides left on click!) */}
      <div
        className="absolute flex flex-col items-center justify-center"
        style={{
          left: `${jarvisCx}%`,
          top: `${jarvisCy}%`,
          transform: 'translate(-50%, -50%)',
          transition: 'left 580ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className="flex flex-col items-center whitespace-nowrap z-20 mb-[4px] pointer-events-none select-none">
          <div className="flex items-center gap-2">
            <span className="w-5 h-[1px] bg-gradient-to-r from-transparent via-[#49C8FF]/70 to-[#9FE6FF]" />
            <span
              className="text-[16px] font-semibold tracking-[0.34em] pl-[0.34em] leading-none bg-clip-text text-transparent"
              style={{
                fontFamily: "'Orbitron', 'Inter', sans-serif",
                backgroundImage:
                  'linear-gradient(180deg, #FFFFFF 0%, #D4F4FF 56%, #56C6FF 100%)',
                filter: 'drop-shadow(0 0 10px rgba(64, 186, 255, 0.55))',
              }}
            >
              JARVIS
            </span>
            <span className="w-5 h-[1px] bg-gradient-to-l from-transparent via-[#49C8FF]/70 to-[#9FE6FF]" />
          </div>
          <span
            className="mt-[4px] text-[7px] font-medium tracking-[0.42em] pl-[0.42em] text-[#7CC7E8]/85 uppercase leading-none"
            style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}
          >
            Neural Core
          </span>
        </div>

        <JarvisCore
          onClick={onSelectRootNode}
          size={expanded ? 202 : 276}
          voiceState={voiceState}
        />

        <div className="flex flex-col items-center gap-[5px] z-20 mt-[-2px]">
          <div className="pointer-events-none inline-flex items-center gap-[4px] px-[7px] py-[2.5px] rounded-[4px] bg-[#0B1528]/90 border border-[#56B8FF]/28 text-[8.5px] leading-none tracking-[0.04em]">
            <span className="text-[#8EB6D6]">SOLVED</span>
            <span className="text-[#E6F5FF] font-medium tabular-nums">
              {globalStats.completed}/{globalStats.total}
            </span>
          </div>
          <span className="pointer-events-none text-[8px] text-[#6FA0BF] tracking-[0.08em] uppercase">
            18 Topics • {globalStats.pct}%
          </span>

          {/* Subtle Always-On "Hey Jarvis" Wake-Word Status Pill */}
          <div className="mt-1 flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              data-voice-toggle="true"
              onClick={onToggleVoice}
              title={
                !voiceSupported
                  ? 'Voice recognition unavailable in this browser'
                  : wakeArmed
                    ? 'Hands-free active — say "Hey Jarvis..." anytime (click to pause)'
                    : 'Enable hands-free "Hey Jarvis" wake word (Hotkey: M)'
              }
              className={[
                'inline-flex items-center gap-1.5 px-2.5 py-[4px] rounded-full text-[9px] font-medium tracking-[0.06em] uppercase transition-all cursor-pointer border',
                voiceState === 'listening'
                  ? 'bg-[#0F3340]/92 border-[#5BD4FF]/85 text-[#CCF4FF] shadow-[0_0_14px_rgba(72,202,255,0.5)]'
                  : voiceState === 'speaking'
                    ? 'bg-[#103832]/90 border-[#5AD6A6]/75 text-[#B8FCE0] shadow-[0_0_12px_rgba(81,208,154,0.38)]'
                    : wakeArmed
                      ? 'bg-[#0A2230]/86 border-[#4BC2EC]/52 text-[#9EE2FB]'
                      : 'bg-[#0A1624]/82 border-[#52A8D8]/30 text-[#9BC9E2] hover:text-white hover:border-[#6CC4F2]/65',
              ].join(' ')}
            >
              {wakeArmed && voiceState === 'idle' ? (
                <span className="w-[6px] h-[6px] rounded-full bg-[#4CD4FF] shadow-[0_0_6px_rgba(76,212,255,0.9)] animate-pulse" />
              ) : (
                <MicIcon className={`w-[10.5px] h-[10.5px] ${voiceState === 'listening' ? 'animate-pulse' : ''}`} />
              )}
              <span>
                {voiceState === 'listening'
                  ? 'Listening...'
                  : voiceState === 'speaking'
                    ? 'Speaking'
                    : wakeArmed
                      ? 'Hey Jarvis'
                      : speechBlocked
                        ? 'Retry Voice'
                        : 'Enable Voice'}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title={voiceMuted ? 'Unmute JARVIS voice' : 'Mute JARVIS voice'}
              aria-label={voiceMuted ? 'Unmute JARVIS voice' : 'Mute JARVIS voice'}
              className={[
                'w-[22px] h-[22px] rounded-full flex items-center justify-center border transition-colors cursor-pointer',
                voiceMuted
                  ? 'bg-white/[0.03] border-white/[0.12] text-[#7D8F94]'
                  : 'bg-[#0A1624]/82 border-[#52A8D8]/30 text-[#9BC9E2] hover:text-white',
              ].join(' ')}
            >
              <VolumeIcon muted={voiceMuted} className="w-[10.5px] h-[10.5px]" />
            </button>
          </div>

          {!expanded && (
            <span className="pointer-events-none mt-0.5 text-[8.5px] text-[#77CBEB]/70 tracking-[0.14em] uppercase">
              Click orb to open roadmap
            </span>
          )}
        </div>
      </div>

      {/* Tier 2: All 18 Connected DSA Category Nodes (expanded after clicking JARVIS!) */}
      {expanded &&
        DSA_CATEGORIES.map((cat, idx) => {
          const pos = CAT_POSITIONS[idx]
          const stats = getCategoryStats(cat, progressMap)
          return (
            <div
              key={cat.id}
              className="absolute z-10 node-expand-anim"
              style={{
                left: `${pos.leftPct}%`,
                top: `${pos.yCenter}%`,
                animationDelay: `${Math.min(idx * 18, 280)}ms`,
              }}
            >
              <StatCard
                category={cat}
                stats={stats}
                selected={Boolean(selectedCategory && cat.id === selectedCategory.id)}
                subdued={Boolean(selectedCategory && cat.id !== selectedCategory.id)}
                onClick={() => onSelectCategory(cat.id)}
              />
            </div>
          )
        })}

      {/* Tier 3: Expanded Question Endpoint Dots (status-colored: Grey / Teal / Green) */}
      {expanded &&
        selectedCategory &&
        expandedQuestions.map((q, idx) => {
          const isSelected = q.id === selectedQuestionId
          const pal = DOT_PALETTE[q.status] || DOT_PALETTE.not_started
          return (
            <button
              key={`dot-${selectedCategory.id}-${q.id}`}
              type="button"
              aria-label={`${q.name} (${q.status})`}
              title={`${q.name} — Click to toggle status`}
              onClick={() => onCycleQuestionStatus(q.id)}
              style={{
                left: `${q.x}%`,
                top: `${q.y}%`,
                opacity: isSelected ? 1 : q.dimmed ? 0.16 : 0.96,
                transform: 'translate(-50%, -50%)',
                background: isSelected
                  ? 'radial-gradient(circle at 35% 35%, #FFFFFF 0%, #F5E1B2 48%, #9A8458 100%)'
                  : pal.bg,
                boxShadow: isSelected
                  ? '0 0 10px 2px rgba(242, 220, 170, 0.85)'
                  : pal.shadow,
                animationDelay: `${Math.min(idx * 14, 240)}ms`,
              }}
              className={[
                'absolute rounded-full z-20 transition-transform duration-150 cursor-pointer',
                isSelected ? 'w-[7.5px] h-[7.5px] scale-125' : 'w-[5.5px] h-[5.5px] hover:scale-125',
              ].join(' ')}
            />
          )
        })}

      {/* Tier 3: Expanded Question Labels */}
      {expanded &&
        selectedCategory &&
        expandedQuestions.map((q, idx) => (
          <div
            key={`lbl-${selectedCategory.id}-${q.id}`}
            className="absolute z-20 node-expand-anim"
            style={{
              left: `calc(${q.x}% + 7px)`,
              top: `${q.y}%`,
              animationDelay: `${Math.min(idx * 12, 220)}ms`,
            }}
          >
            <EntityNode
              question={q}
              status={q.status}
              selected={q.id === selectedQuestionId}
              dimmed={q.dimmed}
              compact={q.compact}
              onClick={onSelectQuestion}
              onCycleStatus={onCycleQuestionStatus}
            />
          </div>
        ))}
    </div>
  )
}
