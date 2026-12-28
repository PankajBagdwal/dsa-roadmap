import { useEffect, useRef } from 'react'
import { AgentSparkIcon, RIAnalysisIcon, SendPaperIcon } from './Icons'

const SUGGESTED_PROMPTS = [
  'What should I solve next?',
  'Explain the complexity of this problem',
  'Show my overall progress stats',
  'Give me a hint for this question',
]

export function AIChatDrawer({
  messages,
  activeAgent,
  onClose,
  onClear,
  onQuickPrompt,
  riMode = false,
}) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="mb-2.5 rounded-[16px] bg-[#0B171A] border border-[#5B9598]/40 shadow-[0_18px_48px_rgba(0,0,0,0.84)] flex flex-col max-h-[300px] overflow-hidden">
      <div className="px-3.5 py-2 border-b border-white/[0.08] flex items-center justify-between shrink-0 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          {riMode ? (
            <RIAnalysisIcon className="w-[14px] h-[14px]" />
          ) : (
            <AgentSparkIcon className="w-[14px] h-[14px]" />
          )}
          <span className="text-[11.5px] font-medium text-[#E5EFEF]">
            {activeAgent.name}
          </span>
          <span className="text-[10px] text-[#7F989B]">• {activeAgent.role}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="px-2 py-0.5 rounded-[5px] text-[10px] text-[#95AEB0] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI panel"
            className="w-5 h-5 rounded-[5px] flex items-center justify-center text-[#95AEB0] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer text-[13px] leading-none"
          >
            ×
          </button>
        </div>
      </div>

      <div className="px-3.5 py-2.5 overflow-y-auto space-y-2.5 flex-1">
        {messages.length === 0 ? (
          <div className="space-y-2">
            <p className="text-[11px] text-[#97ADB0] leading-relaxed">
              {activeAgent.tone}. Ask JARVIS about any topic, pattern, or complexity:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onQuickPrompt(prompt)}
                  className="text-left px-2.5 py-1.5 rounded-[7px] bg-[#132528] hover:bg-[#1A3337] border border-[#4E8487]/28 text-[10.5px] text-[#CFE0E1] transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <SendPaperIcon className="w-[8px] h-[8px] text-[#6CC2BC] shrink-0" />
                  <span>{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.role === 'user'
                  ? 'ml-8 rounded-[10px] px-3 py-2 bg-[#1A3336] border border-[#6DA6A8]/25 text-[11px] text-[#EAF3F3] leading-relaxed'
                  : 'mr-3 rounded-[10px] px-3 py-2 bg-[#0F1E21] border border-white/[0.07] text-[11px] text-[#CBDADE] leading-relaxed'
              }
            >
              {msg.role === 'assistant' && (
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9.5px] uppercase tracking-[0.06em] text-[#69C0BA] font-medium">
                    {msg.agent}
                  </span>
                  <span className="text-[9px] text-[#667D80]">{msg.time}</span>
                </div>
              )}
              <p>{msg.text}</p>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>
    </div>
  )
}
