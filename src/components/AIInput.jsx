import { useState } from 'react'
import { AgentSparkIcon, ChevronDownIcon, MicIcon, RIAnalysisIcon, SendPaperIcon } from './Icons'

export function AIInput({
  value,
  onChange,
  onSubmit,
  agents = [],
  activeAgent,
  onSelectAgent,
  sources = [],
  onToggleSource,
  onToggleAnalysis,
  onFocusInput,
  voiceState = 'idle',
  onToggleVoice,
}) {
  const [agentMenuOpen, setAgentMenuOpen] = useState(false)
  const [sourcesOpen, setSourcesOpen] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!value.trim()) {
      onFocusInput?.()
      return
    }
    onSubmit?.(value.trim())
  }

  const enabledCount = sources.filter((s) => s.enabled).length

  return (
    <div className="relative shrink-0 w-full">
      {/* Agent Switcher Popover */}
      {agentMenuOpen && (
        <div className="absolute bottom-[98px] left-1 sm:left-2 z-50 w-[235px] max-w-[calc(100vw-40px)] rounded-[12px] bg-[#0B171A] border border-[#5B9598]/45 p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.85)]">
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              onClick={() => {
                onSelectAgent(agent)
                setAgentMenuOpen(false)
              }}
              className={[
                'w-full px-2.5 py-2 rounded-[8px] text-left transition-colors cursor-pointer',
                activeAgent?.id === agent.id
                  ? 'bg-[#1D3539] text-[#F1EAE0]'
                  : 'hover:bg-white/[0.06] text-[#CBDADB]',
              ].join(' ')}
            >
              <div className="text-[11.5px] font-medium leading-tight">{agent.name}</div>
              <div className="text-[9.5px] text-[#86A0A4] mt-0.5">{agent.role}</div>
            </button>
          ))}
        </div>
      )}

      {/* +3 Connected Data Sources Popover */}
      {sourcesOpen && (
        <div className="absolute bottom-[98px] left-2 sm:left-[92px] z-50 w-[235px] max-w-[calc(100vw-40px)] rounded-[12px] bg-[#0B171A] border border-[#5B9598]/45 p-2 shadow-[0_18px_48px_rgba(0,0,0,0.85)] space-y-1.5">
          <div className="text-[10px] uppercase tracking-[0.06em] text-[#89A3A6] px-1">
            Connected Sources
          </div>
          {sources.map((src) => (
            <button
              key={src.id}
              type="button"
              onClick={() => onToggleSource(src.id)}
              className="w-full px-2 py-1.5 rounded-[7px] hover:bg-white/[0.05] flex items-center justify-between text-left cursor-pointer"
            >
              <div>
                <div className="text-[11px] text-[#E3EEEE]">{src.name}</div>
                <div className="text-[9.5px] text-[#7D9598]">{src.records}</div>
              </div>
              <span
                className={[
                  'w-2.5 h-2.5 rounded-full',
                  src.enabled ? 'bg-[#54C28E] shadow-[0_0_6px_rgba(84,194,142,0.7)]' : 'bg-[#48575A]',
                ].join(' ')}
              />
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="ai-outer-surface rounded-[20px] p-2.5 shrink-0 w-full"
      >
        {/* Large White Rounded Input Field */}
        <div className="ai-input-pill rounded-full h-[42px] pl-4 pr-1.5 flex items-center gap-2">
          <input
            type="text"
            value={value}
            onFocus={onFocusInput}
            onChange={(e) => onChange(e.target.value)}
            placeholder={voiceState === 'listening' ? 'Listening for command...' : 'Ask a question...'}
            className="flex-1 bg-transparent outline-none text-[12px] text-[#1A2426] placeholder:text-[#5B6B6E] font-normal"
          />
          <button
            type="button"
            data-voice-toggle="true"
            onClick={onToggleVoice}
            aria-label="Speak a voice command"
            title="Voice command (Hotkey: M)"
            className={[
              'w-[28px] h-[28px] rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer',
              voiceState === 'listening'
                ? 'bg-[#0C3D4A] text-[#7CE5FF] ring-2 ring-[#49C8FF]/60 animate-pulse'
                : 'text-[#39555A] hover:text-[#0E272B] hover:bg-black/[0.06]',
            ].join(' ')}
          >
            <MicIcon className="w-[14px] h-[14px]" />
          </button>
          <button
            type="submit"
            aria-label="Send prompt"
            className="w-[30px] h-[30px] rounded-full bg-gradient-to-br from-[#0F2A2D] via-[#0B1C1F] to-[#061012] border border-[#49878A]/45 text-[#E5F2F2] flex items-center justify-center shrink-0 hover:border-[#7AC2C4]/75 transition-colors cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
          >
            <SendPaperIcon className="w-[12px] h-[12px] translate-x-[0.5px]" />
          </button>
        </div>

        {/* Footer Metadata Row */}
        <div className="flex items-center justify-between px-2 pt-2.5 pb-0.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAgentMenuOpen((o) => !o)
                setSourcesOpen(false)
              }}
              className="inline-flex items-center gap-1.5 px-2 py-[3px] rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[10.5px] text-[#DCE6E7] transition-colors cursor-pointer"
            >
              <AgentSparkIcon className="w-[13px] h-[13px]" />
              <span>{activeAgent?.name || 'My agent'}</span>
              <ChevronDownIcon className="w-[10px] h-[10px] text-[#8DA4A8]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSourcesOpen((o) => !o)
                setAgentMenuOpen(false)
              }}
              className="inline-flex items-center gap-1 px-2 py-[3px] rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-[10.5px] text-[#CFE0E2] leading-none cursor-pointer transition-colors"
            >
              <svg className="w-[10px] h-[10px] text-[#8FAEB2]" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M7 4.4V7L8.6 8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
              </svg>
              <span>+{enabledCount}</span>
            </button>
          </div>

            <button
              type="button"
              onClick={onToggleAnalysis}
              className="inline-flex items-center gap-1.5 px-2 py-[3px] rounded-full hover:bg-white/[0.08] text-[10.5px] text-[#DAE5E6] transition-colors cursor-pointer shrink-0"
            >
              <RIAnalysisIcon className="w-[13px] h-[13px]" />
              <span className="hidden sm:inline">Progress Brief</span>
              <span className="inline sm:hidden">Brief</span>
            </button>
        </div>
      </form>
    </div>
  )
}
