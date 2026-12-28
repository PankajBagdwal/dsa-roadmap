export function ToolbarButton({
  children,
  active = false,
  badge,
  title,
  onClick,
  grouped = false,
  className = '',
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={[
        'relative flex items-center justify-center transition-colors duration-150 select-none',
        grouped
          ? 'w-[34px] h-[34px] rounded-[7px]'
          : 'w-[38px] h-[38px] rounded-[9px] toolbar-capsule hover:border-[#5fa5a8]/60',
        active
          ? grouped
            ? 'bg-[#050504] text-[#E4CFA7] shadow-[inset_0_0_0_1px_rgba(220,192,138,0.16)]'
            : 'border-[#E4CFA7]/55 text-[#E4CFA7] bg-[#0a2326]'
          : grouped
            ? 'text-[#C2D2D4] hover:text-white hover:bg-white/[0.04]'
            : 'text-[#C2D2D4] hover:text-white',
        className,
      ].join(' ')}
    >
      {children}
      {badge !== undefined && badge !== null && (
        <span className="notification-badge absolute -top-[3px] -right-[3px] min-w-[14px] h-[14px] px-[3px] rounded-full text-[9px] font-bold leading-[14px] flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  )
}
