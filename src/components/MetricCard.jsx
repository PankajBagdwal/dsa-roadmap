import { MetricIcon } from './Icons'

export function MetricCard({ metric, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick?.(metric)}
      className={[
        'metric-card-surface rounded-[12px] px-3.5 py-2.5 flex flex-col justify-between text-left transition-all duration-150 cursor-pointer min-h-[88px]',
        active ? 'border-[#6FA8AC]/55' : '',
      ].join(' ')}
    >
      <div className="flex items-center gap-2">
        <MetricIcon name={metric.icon} />
        <span className="text-[26px] font-light tracking-[-0.02em] leading-none text-[#E9F0F1]">
          {metric.value}
        </span>
      </div>
      <div className="mt-2 text-[11px] leading-[1.3] text-[#95A7AA] font-normal">
        <div>{metric.labelLine1}</div>
        {metric.labelLine2 && <div>{metric.labelLine2}</div>}
      </div>
    </button>
  )
}
