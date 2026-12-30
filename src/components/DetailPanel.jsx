import {
  ChevronRightIcon,
  DsaTopicIcon,
  ExternalLinkIcon,
  MetricIcon,
  RIAnalysisIcon,
} from './Icons'
import { ProgressTrendChart } from './ProgressTrendChart'
import { SentimentChart } from './SentimentChart'

const DIFF_BADGE = {
  Easy: 'bg-[#173E2F]/75 border border-[#51B983]/55 text-[#7DE2AC]',
  Medium: 'bg-[#362815]/75 border border-[#D49D4A]/55 text-[#EED096]',
  Hard: 'bg-[#3A1918]/75 border border-[#D65850]/55 text-[#F1908A]',
}

const STATUS_OPTS = [
  { id: 'not_started', label: 'Not Started', dot: '#6C7A80', activeCls: 'bg-white/[0.1] border-white/[0.3] text-[#EEF4F5]' },
  { id: 'in_progress', label: 'In Progress', dot: '#4BC2BD', activeCls: 'bg-[#113638]/85 border-[#4BC2BD]/65 text-[#88EAE5]' },
  { id: 'completed', label: 'Completed', dot: '#51B983', activeCls: 'bg-[#143B2B]/85 border-[#51B983]/65 text-[#85E6B3]' },
]

export function DetailPanel({
  mode, // 'category' | 'question' | 'jarvis'
  category,
  catStats,
  globalStats,
  progressMap = {},
  historyMap = {},
  question,
  questionStatus,
  onSetQuestionStatus,
  onSelectCategory,
  onSelectQuestion,
  onBackToCategory,
  onOpenPlayground,
  onOpenTopicModal,
  onOpenBriefModal,
}) {
  if (mode === 'question' && question) {
    return (
      <div className="flex flex-col w-full h-full min-h-0">
        {/* Breadcrumb Pill */}
        <button
          type="button"
          onClick={onBackToCategory}
          title={`Back to ${category.name}`}
          className="breadcrumb-pill rounded-full px-4 py-[7px] mb-[11px] shrink-0 text-left hover:border-[#DFD5B7]/40 transition-colors cursor-pointer"
        >
          <p className="text-[11px] leading-none text-[#BEC8CA] font-normal truncate">
            JARVIS / {category.name} / {question.name}
          </p>
        </button>

        <div className="right-panel-surface rounded-[18px] lg:rounded-[20px] px-3.5 sm:px-5 pt-3.5 sm:pt-4 pb-4 flex flex-col justify-start lg:justify-between gap-2.5 lg:gap-0 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden mobile-scroll">
          {/* Header */}
          <div className="shrink-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <DsaTopicIcon name={category.icon} active />
                <span className="text-[12px] font-medium text-[#D2DADB] truncate">
                  {question.categoryName}
                </span>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-[3px] rounded-[5px] text-[10px] font-medium leading-none shrink-0 ${DIFF_BADGE[question.difficulty]}`}
              >
                {question.difficulty}
              </span>
            </div>

            <h1 className="text-[19px] xl:text-[20px] leading-[1.24] font-normal text-[#F0F4F5] tracking-[-0.015em] mb-3">
              {question.name}
            </h1>

            {/* 3-State Status Selector + Verified External Link */}
            <div className="rounded-[12px] border border-[#5B878B]/20 bg-[#0D1A1D]/55 px-3 py-2.5 space-y-2.5">
              <div className="flex items-center gap-1.5">
                {STATUS_OPTS.map((opt) => {
                  const active = questionStatus === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetQuestionStatus(question.id, opt.id)}
                      className={[
                        'flex-1 px-1.5 sm:px-2 py-1.5 rounded-[7px] border text-[9.5px] sm:text-[10px] font-medium flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer whitespace-nowrap',
                        active
                          ? opt.activeCls
                          : 'bg-white/[0.02] border-white/[0.08] text-[#8FA2A6] hover:text-white hover:bg-white/[0.05]',
                      ].join(' ')}
                    >
                      <span
                        className="w-[6px] h-[6px] rounded-full shrink-0"
                        style={{ backgroundColor: opt.dot }}
                      />
                      <span>{opt.label}</span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5 flex-wrap">
                <button
                  type="button"
                  onClick={onBackToCategory}
                  className="text-[10.5px] text-[#8FA7AA] hover:text-[#E5ECEE] transition-colors cursor-pointer"
                >
                  ← Back to {category.shortName}
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenPlayground && (
                    <button
                      type="button"
                      onClick={() => onOpenPlayground(question)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-[#164236] hover:bg-[#1E5647] border border-[#62D9A2]/50 text-[10.5px] font-medium text-[#E8FBF2] transition-colors cursor-pointer"
                    >
                      <svg className="w-[9.5px] h-[9.5px]" viewBox="0 0 12 12" fill="currentColor">
                        <path d="M2.5 1.5L10.5 6L2.5 10.5V1.5Z" />
                      </svg>
                      <span>Solve & Run</span>
                    </button>
                  )}
                  {question.verifiedUrl ? (
                    <a
                      href={question.verifiedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="explore-btn shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-[10.5px] font-medium text-[#E4EFEF] transition-colors cursor-pointer"
                    >
                      <span>{question.platform}</span>
                      <ExternalLinkIcon className="w-[11px] h-[11px] text-[#9FB8BC]" />
                    </a>
                  ) : (
                    <span className="px-2 py-1 rounded-[6px] bg-white/[0.04] border border-white/[0.08] text-[9.5px] text-[#7D9195]">
                      No ext. link
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Inset Time / Space Complexity Card */}
          <div className="sentiment-card-surface rounded-[14px] px-4 py-3 my-2.5 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-normal text-[#DDE5E7]">Complexity</span>
              <span className="status-badge-moderate inline-flex items-center px-2 py-[2.5px] rounded-[5px] text-[9.5px] font-medium leading-none">
                Optimal Target
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[10px] text-[#87989C] uppercase tracking-[0.04em]">
                  Time
                </div>
                <div className="text-[20px] font-normal tracking-[-0.02em] text-[#F1F5F6] mt-0.5 tabular-nums">
                  {question.time}
                </div>
              </div>
              <div className="border-l border-white/[0.08] pl-3">
                <div className="text-[10px] text-[#87989C] uppercase tracking-[0.04em]">
                  Space
                </div>
                <div className="text-[20px] font-normal tracking-[-0.02em] text-[#9CE3DF] mt-0.5 tabular-nums">
                  {question.space}
                </div>
              </div>
            </div>
          </div>

          {/* Problem Description */}
          <div className="metric-card-surface rounded-[12px] px-4 py-3 shrink-0">
            <div className="text-[10.5px] font-medium text-[#B9CBCE] mb-1">
              Problem Description
            </div>
            <p className="text-[11px] leading-[1.45] text-[#94A8AB]">
              {question.description}
            </p>
          </div>

          {/* Expected Approach */}
          <div className="mt-2.5 shrink-0">
            <div className="flex items-center gap-2 mb-1.5 px-0.5">
              <RIAnalysisIcon className="w-[14px] h-[14px]" />
              <span className="text-[11.5px] font-medium text-[#D2DFE1]">
                Expected Approach
              </span>
            </div>
            <div className="ri-inset-surface rounded-[12px] px-4 py-2.5">
              <p className="text-[11px] leading-[1.42] text-[#A9BCBF]">
                {question.approach}
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Category Overview OR Global JARVIS Overview
  const isJarvis = mode === 'jarvis'
  const stats = isJarvis ? globalStats : catStats
  const heading = isJarvis ? 'DSA Roadmap Overview' : category.name
  const subLabel = isJarvis ? 'JARVIS • 18 Topics' : 'DSA Topic'
  const breadcrumb = isJarvis
    ? 'JARVIS / Complete DSA Roadmap — 18 Categories'
    : `JARVIS / DSA Roadmap / ${category.name}`

  const statusBadgeText =
    stats.completed === stats.total && stats.total > 0
      ? 'Completed'
      : stats.inProgress > 0 || stats.completed > 0
        ? 'In Progress'
        : 'Not Started'

  const statusBadgeClass =
    statusBadgeText === 'Completed'
      ? 'status-badge-active'
      : statusBadgeText === 'In Progress'
        ? 'bg-[#123A3C]/70 border border-[#4BC2BD]/55 text-[#88EAE5]'
        : 'bg-white/[0.06] border border-white/[0.16] text-[#B8C6C9]'

  const recommended = catStats.nextQuestion

  // Compute live Easy / Medium / Hard solved counts cleanly
  const diffSolved = (() => {
    if (isJarvis) {
      return {
        easy: stats.easySolved ?? 0,
        medium: stats.mediumSolved ?? 0,
        hard: stats.hardSolved ?? 0,
      }
    }
    let easy = 0
    let medium = 0
    let hard = 0
    for (const q of category.questions) {
      if ((progressMap[q.id] || 'not_started') === 'completed') {
        if (q.difficulty === 'Easy') easy++
        else if (q.difficulty === 'Medium') medium++
        else hard++
      }
    }
    return { easy, medium, hard }
  })()

  const statusMeta =
    stats.pct >= 100
      ? { label: 'Complete', cls: 'text-[#89CFA9] border-[#519471]/40 bg-[#12261E]/70' }
      : stats.completed > 0 || stats.inProgress > 0
        ? { label: 'In progress', cls: 'text-[#DFD3B5] border-[#BFA980]/35 bg-[#1C1A15]/70' }
        : { label: 'Not started', cls: 'text-[#8FA0A4] border-white/[0.1] bg-white/[0.03]' }

  const trackBars = [
    { label: 'Easy', solved: diffSolved.easy, total: stats.easy, color: '#5EA884' },
    { label: 'Medium', solved: diffSolved.medium, total: stats.medium, color: '#C2A26E' },
    { label: 'Hard', solved: diffSolved.hard, total: stats.hard, color: '#B86E69' },
  ]

  const completedPct = (stats.completed / Math.max(1, stats.total)) * 100
  const activePct = (stats.inProgress / Math.max(1, stats.total)) * 100

  return (
    <div className="flex flex-col w-full h-full min-h-0">
      {/* Breadcrumb Pill */}
      <button
        type="button"
        onClick={() => onOpenTopicModal('all')}
        className="breadcrumb-pill rounded-full px-4 py-[7px] mb-[11px] shrink-0 text-left hover:border-[#DFD5B7]/40 transition-colors cursor-pointer"
      >
        <p className="text-[11px] leading-none text-[#BEC8CA] font-normal truncate">
          {breadcrumb}
        </p>
      </button>

      {/* Main Tall Floating Panel */}
      <div className="right-panel-surface rounded-[18px] lg:rounded-[20px] px-3.5 sm:px-4 pt-3.5 pb-3 flex flex-col justify-start lg:justify-between gap-1.5 lg:gap-0 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden mobile-scroll">
        {/* Top Section */}
        <div className="shrink-0">
          <div className="flex items-center gap-2 mb-1.5">
            <DsaTopicIcon name={isJarvis ? 'graph' : category.icon} active />
            <span className="text-[11.5px] font-medium text-[#D2DADB] tracking-[0.01em]">
              {subLabel}
            </span>
          </div>

          <h1 className="text-[19px] xl:text-[20px] leading-[1.2] font-normal text-[#F0F4F5] tracking-[-0.015em] mb-2">
            {heading}
          </h1>

          {/* Status & Action Box */}
          <div className="rounded-[11px] border border-[#5B878B]/20 bg-[#0D1A1D]/55 px-3 py-2 flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <span
                className={`inline-flex items-center px-2 py-[2px] rounded-[5px] text-[9.5px] font-medium leading-none mb-1 ${statusBadgeClass}`}
              >
                {statusBadgeText}
              </span>
              <p className="text-[10px] leading-[1.3] text-[#8FA2A6]">
                <span className="text-[#E2ECEE] font-medium">
                  {stats.completed} of {stats.total}
                </span>{' '}
                questions completed ({stats.inProgress} in progress)
              </p>
            </div>
            <button
              type="button"
              onClick={() => (isJarvis ? onOpenBriefModal() : onOpenTopicModal('all'))}
              className="explore-btn shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[10.5px] font-medium text-[#DDE6E8] transition-colors cursor-pointer"
            >
              <span>{isJarvis ? 'Study brief' : 'View list'}</span>
              <ChevronRightIcon className="w-3 h-3 text-[#9FB4B8]" />
            </button>
          </div>
        </div>

        {/* Minimalist Progress Trend Graph (directly ABOVE Learning Progress!) */}
        <ProgressTrendChart
          isJarvis={isJarvis}
          category={category}
          progressMap={progressMap}
          historyMap={historyMap}
          stats={stats}
          onSelectCategory={onSelectCategory}
        />

        {/* Executive-Grade Minimalist Learning Progress Card */}
        <button
          type="button"
          onClick={() => onOpenTopicModal('all')}
          className="group rounded-[14px] px-4 py-2.5 mt-2 mb-2 shrink-0 text-left w-full cursor-pointer transition-colors duration-150 border border-white/[0.08] hover:border-white/[0.16]"
          style={{
            background: 'linear-gradient(180deg, #0D1215 0%, #090C0F 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.055), 0 8px 24px rgba(0, 0, 0, 0.36)',
          }}
        >
          {/* Header Row */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-medium tracking-[0.015em] text-[#C6D0D2]">
              Learning Progress
            </span>
            <span
              className={`inline-flex items-center px-2 py-[2.5px] rounded-[5px] border text-[9.5px] font-medium leading-none ${statusMeta.cls}`}
            >
              {statusMeta.label}
            </span>
          </div>

          {/* Main Readout + Precision Chronometer Dial */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-[32px] font-light tracking-[-0.035em] leading-none text-[#F2F5F6] tabular-nums">
                  {stats.completed}
                </span>
                <span className="text-[13px] font-normal text-[#6C7B80] tabular-nums">
                  / {stats.total} solved
                </span>
              </div>

              {/* Clean Segmented Hairline Progress Track */}
              <div className="mt-2.5 h-[3.5px] w-full rounded-full bg-white/[0.065] overflow-hidden flex">
                {completedPct > 0 && (
                  <div
                    className="h-full bg-[#DFD4B8] transition-all duration-500 ease-out"
                    style={{ width: `${completedPct}%` }}
                  />
                )}
                {activePct > 0 && (
                  <div
                    className="h-full bg-[#4C8B8C] transition-all duration-500 ease-out"
                    style={{ width: `${activePct}%` }}
                  />
                )}
              </div>

              {/* Compact Precision Difficulty Split Row */}
              <div className="mt-2.5 grid grid-cols-3 gap-2.5 pt-2 border-t border-white/[0.06]">
                {trackBars.map((bar) => {
                  const pct = (bar.solved / Math.max(1, bar.total)) * 100
                  return (
                    <div key={bar.label} className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[9.5px] leading-none">
                        <span
                          className="w-[4.5px] h-[4.5px] rounded-full shrink-0"
                          style={{ backgroundColor: bar.color }}
                        />
                        <span className="text-[#87969A]">{bar.label}</span>
                      </div>
                      <div className="mt-[4px] text-[10.5px] font-medium text-[#E0E7E8] tabular-nums leading-none">
                        {bar.solved}
                        <span className="text-[#5F6E73] font-normal">/{bar.total}</span>
                      </div>
                      <div className="mt-[4px] h-[2px] w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${pct}%`, backgroundColor: bar.color }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Minimalist Stationary Chronometer Dial */}
            <SentimentChart stats={stats} />
          </div>
        </button>

        {/* 2x2 Metric Grid */}
        <div className="grid grid-cols-2 gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenTopicModal('all')}
            className="metric-card-surface rounded-[11px] px-3 py-1.5 flex flex-col justify-between text-left min-h-[62px] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <MetricIcon name="document" />
              <span className="text-[21px] font-light tracking-[-0.02em] leading-none text-[#E9F0F1] tabular-nums">
                {stats.total}
              </span>
            </div>
            <div className="mt-1 text-[10px] text-[#95A7AA]">Total Questions</div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTopicModal('completed')}
            className="metric-card-surface rounded-[11px] px-3 py-1.5 flex flex-col justify-between text-left min-h-[62px] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <MetricIcon name="checkCircle" />
              <span className="text-[21px] font-light tracking-[-0.02em] leading-none text-[#84E5B2] tabular-nums">
                {stats.completed}
              </span>
            </div>
            <div className="mt-1 text-[10px] text-[#95A7AA]">Completed</div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTopicModal('remaining')}
            className="metric-card-surface rounded-[11px] px-3 py-1.5 flex flex-col justify-between text-left min-h-[62px] cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <MetricIcon name="servicesCloud" />
              <span className="text-[21px] font-light tracking-[-0.02em] leading-none text-[#E9F0F1] tabular-nums">
                {stats.remaining}
              </span>
            </div>
            <div className="mt-1 text-[10px] text-[#95A7AA]">Remaining</div>
          </button>

          <button
            type="button"
            onClick={() => onOpenTopicModal('all')}
            className="metric-card-surface rounded-[11px] px-3 py-1.5 flex flex-col justify-between text-left min-h-[62px] cursor-pointer"
          >
            <div className="space-y-[2px]">
              <div className="flex items-center justify-between text-[9.5px] leading-tight">
                <span className="text-[#6CD19B]">Easy</span>
                <span className="text-[#E6EFEF] font-medium tabular-nums">{stats.easy}</span>
              </div>
              <div className="flex items-center justify-between text-[9.5px] leading-tight">
                <span className="text-[#E3B86A]">Medium</span>
                <span className="text-[#E6EFEF] font-medium tabular-nums">{stats.medium}</span>
              </div>
              <div className="flex items-center justify-between text-[9.5px] leading-tight">
                <span className="text-[#E5736B]">Hard</span>
                <span className="text-[#E6EFEF] font-medium tabular-nums">{stats.hard}</span>
              </div>
            </div>
            <div className="mt-0.5 text-[9.5px] text-[#95A7AA]">Difficulty Split</div>
          </button>
        </div>

        {/* Bottom Recommended Next Question Card */}
        <div className="mt-2 shrink-0">
          <div className="flex items-center gap-2 mb-1 px-0.5">
            <RIAnalysisIcon className="w-[14px] h-[14px]" />
            <span className="text-[11px] font-medium text-[#D2DFE1]">
              Recommended Next Question
            </span>
          </div>
          {recommended && (
            <button
              type="button"
              onClick={() => onSelectQuestion(recommended)}
              className="ri-inset-surface w-full text-left rounded-[11px] px-3.5 py-2 hover:border-[#6BBAB5]/45 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <h3 className="text-[12px] font-semibold text-[#EAF0F1] truncate">
                  {recommended.name}
                </h3>
                <span
                  className={`px-1.5 py-[2px] rounded-[4px] text-[9px] font-medium shrink-0 ${DIFF_BADGE[recommended.difficulty]}`}
                >
                  {recommended.difficulty}
                </span>
              </div>
              <p className="text-[10.5px] leading-[1.36] text-[#8FA0A3] truncate">
                {recommended.time} time • {recommended.space} space • {recommended.approach}
              </p>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
