import { DsaTopicIcon } from './Icons'

export function StatCard({ category, stats, selected, subdued, onClick }) {
  const pctColor =
    stats.completed === stats.total && stats.total > 0
      ? 'text-[#62D098]'
      : stats.inProgress > 0 || stats.completed > 0
        ? 'text-[#64CFCB]'
        : 'text-[#819599]'

  return (
    <button
      type="button"
      title={`${category.name} — ${stats.completed}/${stats.total} completed`}
      onClick={onClick}
      style={{ opacity: selected ? 1 : subdued ? 0.62 : 0.9 }}
      className={[
        'group w-[196px] h-[33px] px-2.5 rounded-[8px] flex items-center justify-between gap-2 text-left transition-all duration-150 cursor-pointer select-none',
        selected ? 'stat-card-selected' : 'stat-card-default hover:!opacity-100',
      ].join(' ')}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <DsaTopicIcon name={category.icon} active={selected} />
        <span
          className={[
            'text-[10.5px] font-medium leading-none truncate',
            selected ? 'text-[#FAF6EB]' : 'text-[#CFDBDD] group-hover:text-white',
          ].join(' ')}
        >
          {category.shortName}
        </span>
      </div>
      <span
        className={[
          'text-[9px] font-medium leading-none shrink-0 tabular-nums px-1.5 py-[2.5px] rounded-[4px]',
          selected ? 'bg-[#E2CFA9]/16 text-[#F0DFBA]' : `bg-white/[0.04] ${pctColor}`,
        ].join(' ')}
      >
        {stats.completed}/{stats.total}
      </span>
    </button>
  )
}
