const STATUS_STYLE = {
  not_started: {
    dot: '#6C7A80',
    glow: 'none',
    label: 'Not Started',
  },
  in_progress: {
    dot: '#4BC2BD',
    glow: '0 0 6px rgba(75, 194, 189, 0.72)',
    label: 'In Progress',
  },
  completed: {
    dot: '#51B983',
    glow: '0 0 6px rgba(81, 185, 131, 0.75)',
    label: 'Completed',
  },
}

const DIFF_COLOR = {
  Easy: 'text-[#6CD19B]',
  Medium: 'text-[#E3B86A]',
  Hard: 'text-[#E5736B]',
}

export function EntityNode({
  question,
  status = 'not_started',
  selected,
  dimmed,
  compact = false,
  onClick,
  onCycleStatus,
}) {
  const st = STATUS_STYLE[status] || STATUS_STYLE.not_started

  return (
    <div
      style={{ opacity: selected ? 1 : dimmed ? 0.16 : 0.94 }}
      className={[
        'group flex items-center gap-1.5 transition-all duration-150 select-none pl-1.5 pr-1.5 rounded-[5px]',
        compact ? 'py-[1px]' : 'py-[2px]',
        selected
          ? 'bg-white/[0.08] ring-1 ring-[#DFD5B7]/45'
          : 'hover:bg-white/[0.045]',
      ].join(' ')}
    >
      {/* Subtle 3-state progress indicator (Grey = Not Started, Teal = In Progress, Green = Completed) */}
      <button
        type="button"
        title={`Status: ${st.label} (click to cycle)`}
        aria-label={`Toggle status for ${question.name} (currently ${st.label})`}
        onClick={(e) => {
          e.stopPropagation()
          onCycleStatus?.(question.id)
        }}
        className="w-[7px] h-[7px] rounded-full shrink-0 cursor-pointer transition-transform hover:scale-125"
        style={{ backgroundColor: st.dot, boxShadow: st.glow }}
      />

      <button
        type="button"
        title={`${question.name} • ${question.difficulty} • ${st.label}`}
        onClick={() => onClick(question)}
        className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer"
      >
        <span
          className={[
            'whitespace-nowrap truncate leading-tight font-normal transition-colors',
            compact ? 'text-[10px] max-w-[162px]' : 'text-[10.8px] max-w-[172px]',
            selected
              ? 'text-[#F6F0E1]'
              : status === 'completed'
                ? 'text-[#BEE5D0] group-hover:text-white'
                : 'text-[#C8D4D5] group-hover:text-white',
          ].join(' ')}
        >
          {question.name}
        </span>
        <span
          className={[
            'text-[8px] font-medium leading-none shrink-0 uppercase tracking-[0.03em] opacity-75',
            DIFF_COLOR[question.difficulty] || 'text-[#9BB0B3]',
          ].join(' ')}
        >
          {question.difficulty[0]}
        </span>
      </button>
    </div>
  )
}
