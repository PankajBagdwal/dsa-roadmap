import { useEffect, useState } from 'react'
import { DSA_CATEGORIES, getCategoryStats, getStatus } from '../data/dsaData'
import { BrandLogoIcon, ExternalLinkIcon, SearchIcon } from './Icons'

function ModalShell({ title, subtitle, onClose, width = 'max-w-[740px]', children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[4px] p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`right-panel-surface w-full ${width} max-h-[90dvh] sm:max-h-[84vh] rounded-[16px] sm:rounded-[18px] flex flex-col overflow-hidden`}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <h2 className="text-[16px] font-medium text-[#EEF4F5] truncate">{title}</h2>
            {subtitle && (
              <p className="text-[11px] text-[#8DA2A6] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-[8px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-[#B7C7C9] hover:text-white flex items-center justify-center cursor-pointer transition-colors text-[18px] leading-none"
          >
            ×
          </button>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 mobile-scroll">{children}</div>
      </div>
    </div>
  )
}

export function TopicDetailsModal({
  category,
  initialFilter = 'all',
  progressMap,
  onSetStatus,
  onSelectQuestion,
  onClose,
}) {
  const [filter, setFilter] = useState(initialFilter)
  useEffect(() => {
    setFilter(initialFilter)
  }, [initialFilter])

  const stats = getCategoryStats(category, progressMap)
  const items = category.questions.filter((q) => {
    const st = getStatus(progressMap, q.id)
    if (filter === 'completed') return st === 'completed'
    if (filter === 'remaining') return st !== 'completed'
    if (filter === 'in_progress') return st === 'in_progress'
    if (filter === 'Easy' || filter === 'Medium' || filter === 'Hard') {
      return q.difficulty === filter
    }
    return true
  })

  return (
    <ModalShell
      title={category.name}
      subtitle={`${stats.completed}/${stats.total} completed (${stats.pct}%) • ${stats.easy} Easy / ${stats.medium} Medium / ${stats.hard} Hard`}
      onClose={onClose}
      width="max-w-[820px]"
    >
      <div className="flex flex-wrap items-center gap-1.5 mb-4 border-b border-white/[0.08] pb-3">
        {[
          { id: 'all', label: `All (${stats.total})` },
          { id: 'remaining', label: `Remaining (${stats.remaining})` },
          { id: 'in_progress', label: `In Progress (${stats.inProgress})` },
          { id: 'completed', label: `Completed (${stats.completed})` },
          { id: 'Easy', label: 'Easy' },
          { id: 'Medium', label: 'Medium' },
          { id: 'Hard', label: 'Hard' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={[
              'px-2.5 py-1 rounded-[7px] text-[11px] font-medium cursor-pointer transition-colors border',
              filter === t.id
                ? 'bg-[#20383B] text-[#F1EAD9] border-[#DFD5B7]/45'
                : 'text-[#96AAAD] hover:text-white hover:bg-white/[0.05] border-transparent',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <div className="py-10 text-center text-[12px] text-[#7D9599]">
            No questions match this filter yet.
          </div>
        ) : (
          items.map((q) => {
            const st = getStatus(progressMap, q.id)
            return (
              <div
                key={q.id}
                className="ri-inset-surface rounded-[11px] px-4 py-2.5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectQuestion(q)
                    onClose()
                  }}
                  className="min-w-0 flex-1 text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] text-[#EDF3F4] group-hover:text-white font-medium truncate">
                      {q.name}
                    </span>
                    <span
                      className={
                        q.difficulty === 'Easy'
                          ? 'text-[9.5px] text-[#6CD19B]'
                          : q.difficulty === 'Medium'
                            ? 'text-[9.5px] text-[#E3B86A]'
                            : 'text-[9.5px] text-[#E5736B]'
                      }
                    >
                      {q.difficulty}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#809599] mt-0.5 truncate">
                    {q.time} • {q.space} • {q.approach}
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {q.verifiedUrl && (
                    <a
                      href={q.verifiedUrl}
                      target="_blank"
                      rel="noreferrer"
                      title={`Open on ${q.platform}`}
                      className="w-7 h-7 rounded-[6px] bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] flex items-center justify-center text-[#9BB7BB] hover:text-white"
                    >
                      <ExternalLinkIcon className="w-[11px] h-[11px]" />
                    </a>
                  )}
                  <select
                    value={st}
                    onChange={(e) => onSetStatus(q.id, e.target.value)}
                    aria-label={`Progress status for ${q.name}`}
                    className="rounded-[6px] bg-[#0B171A] border border-[#4E8487]/35 px-2 py-1 text-[10.5px] text-[#DCE7E8] outline-none cursor-pointer"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            )
          })
        )}
      </div>
    </ModalShell>
  )
}

export function StudyPlanModal({ globalStats, savedPlan, onSavePlan, onClose, onSaved }) {
  const [dailyPace, setDailyPace] = useState(savedPlan?.dailyPace ?? 3)
  const [focusDiff, setFocusDiff] = useState(savedPlan?.focusDiff ?? 'Balanced')

  const daysNeeded = Math.max(1, Math.ceil(globalStats.remaining / Math.max(1, dailyPace)))
  const finishDate = new Date(Date.now() + daysNeeded * 86400000).toLocaleDateString(
    undefined,
    { month: 'short', day: 'numeric', year: 'numeric' }
  )

  return (
    <ModalShell
      title="DSA Study Pace Planner"
      subtitle={`${globalStats.remaining} remaining of ${globalStats.total} problems`}
      onClose={onClose}
      width="max-w-[560px]"
    >
      <div className="space-y-4">
        <div className="ri-inset-surface rounded-[12px] p-4 space-y-3">
          <div>
            <div className="flex justify-between text-[12px] mb-1.5">
              <span className="text-[#C8D8DA]">Problems per day</span>
              <span className="text-[#E6D4B0] font-medium">{dailyPace} / day</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={dailyPace}
              onChange={(e) => setDailyPace(Number(e.target.value))}
              className="w-full accent-[#5CB7B2] cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            {['Foundations', 'Balanced', 'Interview Sprint'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFocusDiff(m)}
                className={[
                  'flex-1 px-2.5 py-1.5 rounded-[7px] text-[10.5px] border cursor-pointer transition-colors',
                  focusDiff === m
                    ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                    : 'bg-white/[0.03] border-white/[0.08] text-[#98AEB1] hover:text-white',
                ].join(' ')}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="sentiment-card-surface rounded-[12px] p-4">
            <div className="text-[11px] text-[#92A5A8]">Estimated Duration</div>
            <div className="text-[28px] font-light text-[#F0F5F6] mt-1 tabular-nums">
              {daysNeeded} days
            </div>
          </div>
          <div className="metric-card-surface rounded-[12px] p-4">
            <div className="text-[11px] text-[#92A5A8]">Target Completion</div>
            <div className="text-[19px] font-normal text-[#E4CFA9] mt-2">
              {finishDate}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-[8px] border border-white/[0.14] text-[12px] text-[#B8C9CB] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onSavePlan?.({ dailyPace, focusDiff, finishDate })
              onSaved(`Study target saved: ${dailyPace}/day (${focusDiff}) • ETA ${finishDate}`)
              onClose()
            }}
            className="px-4 py-2 rounded-[8px] bg-[#1F4A4D] hover:bg-[#275C60] border border-[#6CC4BF]/55 text-[12px] font-medium text-[#F2FAFA] cursor-pointer"
          >
            Save Study Target
          </button>
        </div>
      </div>
    </ModalShell>
  )
}

export function StudyBriefModal({ progressMap, globalStats, onClose, onCopied }) {
  const lines = [
    'JARVIS — DSA ROADMAP PROGRESS REPORT',
    `Generated: ${new Date().toLocaleString()}`,
    `Overall: ${globalStats.completed}/${globalStats.total} completed (${globalStats.pct}%) | ${globalStats.inProgress} in progress`,
    '================================================',
    '',
    ...DSA_CATEGORIES.map((cat) => {
      const s = getCategoryStats(cat, progressMap)
      return `- ${cat.name}: ${s.completed}/${s.total} (${s.pct}%)  [E:${s.easy} M:${s.medium} H:${s.hard}]`
    }),
  ]
  const text = lines.join('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      onCopied('Progress report copied to clipboard')
    } catch {
      onCopied('Select report text to copy')
    }
  }

  const handleDownload = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'jarvis-dsa-progress.txt'
    a.click()
    URL.revokeObjectURL(url)
    onCopied('Downloaded jarvis-dsa-progress.txt')
  }

  return (
    <ModalShell
      title="DSA Roadmap Progress Brief"
      subtitle="Summary across all 18 categories"
      onClose={onClose}
      width="max-w-[660px]"
    >
      <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-[#CFE0E2] bg-[#071012] border border-[#4D8487]/28 rounded-[12px] p-4 max-h-[340px] overflow-y-auto">
        {text}
      </pre>
      <div className="flex justify-end gap-2.5 mt-4">
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 rounded-[8px] border border-white/[0.14] hover:border-[#DFD5B7]/50 text-[12px] text-[#DCE7E8] cursor-pointer"
        >
          Copy Report
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="px-4 py-2 rounded-[8px] bg-[#1F4A4D] hover:bg-[#275C60] border border-[#6CC4BF]/55 text-[12px] font-medium text-[#F2FAFA] cursor-pointer"
        >
          Download .txt
        </button>
      </div>
    </ModalShell>
  )
}

export function NavigationDrawer({ open, progressMap, selectedCategoryId, onSelectCategory, onClose }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/55 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="right-panel-surface w-[min(290px,86vw)] h-full border-y-0 border-l-0 rounded-r-[18px] p-4 sm:p-5 flex flex-col safe-bottom">
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <BrandLogoIcon className="w-[28px] h-[28px]" />
            <div className="text-[13.5px] font-semibold text-[#F0E9DC] leading-none">
              DSA Roadmap
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[7px] hover:bg-white/[0.08] text-[#B3C4C6] hover:text-white cursor-pointer text-[16px]"
          >
            ×
          </button>
        </div>

        <nav className="space-y-1 overflow-y-auto flex-1 pr-1">
          {DSA_CATEGORIES.map((cat) => {
            const s = getCategoryStats(cat, progressMap)
            const active = cat.id === selectedCategoryId
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.id)
                  onClose()
                }}
                className={[
                  'w-full px-3 py-2 rounded-[8px] flex items-center justify-between text-left transition-colors cursor-pointer',
                  active
                    ? 'bg-[#1F373A] text-[#F5EFE0] border border-[#DFD5B7]/30'
                    : 'hover:bg-white/[0.06] text-[#D7E3E5] hover:text-white border border-transparent',
                ].join(' ')}
              >
                <span className="text-[11.5px] truncate">{cat.name}</span>
                <span className="px-1.5 py-0.5 rounded-[4px] bg-white/[0.06] text-[9.5px] text-[#9AB3B6] tabular-nums shrink-0">
                  {s.completed}/{s.total}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export function CommandSearchModal({ open, query, onQueryChange, results, onSelect, onClose }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[64px] sm:pt-[90px] bg-black/60 backdrop-blur-[3px] px-3 sm:px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search DSA topics and questions"
        className="right-panel-surface w-full max-w-[540px] rounded-[16px] overflow-hidden"
      >
        <div className="px-4 py-3 border-b border-white/[0.08] flex items-center gap-2.5">
          <SearchIcon className="w-[15px] h-[15px] text-[#8DA9AC]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search any DSA topic or question (e.g. Kadane, Dijkstra, N-Queens)..."
            className="flex-1 bg-transparent outline-none text-[12.5px] text-[#EEF4F5] placeholder:text-[#758D90]"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-[#9BB0B3] cursor-pointer"
          >
            ESC
          </button>
        </div>
        <div className="max-h-[340px] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-8 text-center text-[12px] text-[#7E9498]">
              No matching topics or questions found.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onSelect(item)
                  onClose()
                }}
                className="w-full px-3 py-2 rounded-[9px] hover:bg-white/[0.07] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[12px] text-[#EAF2F3] truncate">{item.title}</div>
                  <div className="text-[10px] text-[#7E9599]">{item.subtitle}</div>
                </div>
                <span
                  className={[
                    'text-[9.5px] px-2 py-0.5 rounded shrink-0',
                    item.badge === 'Easy'
                      ? 'bg-[#173E2F] text-[#7DE2AC]'
                      : item.badge === 'Medium'
                        ? 'bg-[#362815] text-[#EED096]'
                        : item.badge === 'Hard'
                          ? 'bg-[#3A1918] text-[#F1908A]'
                          : 'bg-white/[0.06] text-[#B8CED0]',
                  ].join(' ')}
                >
                  {item.badge}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
