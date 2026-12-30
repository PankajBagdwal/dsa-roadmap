import { useEffect, useMemo, useRef, useState } from 'react'
import { loadJsonStorage, saveJsonStorage } from '../data/dsaData'
import { runCode } from '../utils/codeRunner'
import { highlightToHtml } from '../utils/highlightCode'
import { getDefaultStdin, getStarterCode, IDE_LANGUAGES } from '../utils/starterTemplates'
import { useIsDesktop } from '../utils/useIsDesktop'
import { ExternalLinkIcon, RIAnalysisIcon } from './Icons'

const DIFF_BADGE = {
  Easy: 'bg-[#173E2F]/75 border border-[#51B983]/55 text-[#7DE2AC]',
  Medium: 'bg-[#362815]/75 border border-[#D49D4A]/55 text-[#EED096]',
  Hard: 'bg-[#3A1918]/75 border border-[#D65850]/55 text-[#F1908A]',
}

const STATUS_OPTS = [
  { id: 'not_started', label: 'Todo', full: 'Not Started', dot: '#6C7A80', cls: 'bg-white/[0.1] border-white/[0.3] text-[#EEF4F5]' },
  { id: 'in_progress', label: 'Doing', full: 'In Progress', dot: '#4BC2BD', cls: 'bg-[#113638]/85 border-[#4BC2BD]/65 text-[#88EAE5]' },
  { id: 'completed', label: 'Solved', full: 'Completed', dot: '#51B983', cls: 'bg-[#143B2B]/85 border-[#51B983]/65 text-[#85E6B3]' },
]

export function CodePlaygroundModal({
  question,
  category,
  questionStatus,
  storageKeys,
  onSetQuestionStatus,
  onClose,
  onNotice,
}) {
  const isDesktop = useIsDesktop()
  const [language, setLanguage] = useState(() => {
    const saved = loadJsonStorage(storageKeys.prefs, {})
    return IDE_LANGUAGES.some((l) => l.id === saved?.ideLanguage)
      ? saved.ideLanguage
      : 'javascript'
  })
  const [leftTab, setLeftTab] = useState('problem') // 'problem' | 'approach' | 'notes'
  const [consoleTab, setConsoleTab] = useState('output') // 'output' | 'stdin'
  const [mobilePane, setMobilePane] = useState('code') // 'problem' | 'code' | 'output'
  const [fontSize, setFontSize] = useState(13)

  // Persistent per-question code & stdin & notes maps
  const [codeMap, setCodeMap] = useState(() => {
    const raw = loadJsonStorage(storageKeys.code, {})
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  })
  const [notesMap, setNotesMap] = useState(() => {
    const raw = loadJsonStorage(storageKeys.notes, {})
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  })

  const codeKey = `${question.id}::${language}`
  const stdinKey = `${question.id}::stdin`
  const code = codeMap[codeKey] ?? getStarterCode(question, language)
  const stdin = codeMap[stdinKey] ?? getDefaultStdin(question)
  const noteText = notesMap[question.id] ?? ''

  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null) // { status, stdout, stderr, runtimeMs }

  const gutterRef = useRef(null)
  const highlightRef = useRef(null)
  const textareaRef = useRef(null)

  const highlightedHtml = useMemo(
    () => highlightToHtml(code, language),
    [code, language]
  )

  const langMeta = useMemo(
    () => IDE_LANGUAGES.find((l) => l.id === language) || IDE_LANGUAGES[0],
    [language]
  )

  const lineCount = useMemo(() => Math.max(1, code.split('\n').length), [code])

  useEffect(() => {
    saveJsonStorage(storageKeys.code, codeMap)
  }, [storageKeys.code, codeMap])

  useEffect(() => {
    saveJsonStorage(storageKeys.notes, notesMap)
  }, [storageKeys.notes, notesMap])

  // Remember last selected language
  useEffect(() => {
    const current = loadJsonStorage(storageKeys.prefs, {})
    if (current && typeof current === 'object') {
      saveJsonStorage(storageKeys.prefs, { ...current, ideLanguage: language })
    }
  }, [storageKeys.prefs, language])

  // Reset console status when switching question
  useEffect(() => {
    setResult(null)
    setConsoleTab('output')
  }, [question.id])

  // Keyboard shortcuts: Esc closes modal, Ctrl/Cmd+Enter runs code
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose()
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        handleRun()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const updateCode = (val) => {
    setCodeMap((prev) => ({ ...prev, [codeKey]: val }))
  }

  const updateStdin = (val) => {
    setCodeMap((prev) => ({ ...prev, [stdinKey]: val }))
  }

  const updateNote = (val) => {
    setNotesMap((prev) => ({ ...prev, [question.id]: val }))
  }

  const handleResetCode = () => {
    const starter = getStarterCode(question, language)
    updateCode(starter)
    setResult(null)
    onNotice?.(`Reset ${langMeta.label} template`)
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      onNotice?.('Code copied to clipboard')
    } catch {
      onNotice?.('Select code to copy')
    }
  }

  const handleRun = async () => {
    if (running) return
    setRunning(true)
    setConsoleTab('output')
    if (!isDesktop) setMobilePane('output')
    const out = await runCode({ language, code, stdin })
    setResult(out)
    setRunning(false)
  }

  const handleEditorKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const el = e.currentTarget
      const start = el.selectionStart
      const end = el.selectionEnd
      const indent = language === 'javascript' ? '  ' : '    '
      const next = code.slice(0, start) + indent + code.slice(end)
      updateCode(next)
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + indent.length
      })
    } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
      const el = e.currentTarget
      const start = el.selectionStart
      const lineStart = code.lastIndexOf('\n', start - 1) + 1
      const currentLine = code.slice(lineStart, start)
      const leading = (currentLine.match(/^\s*/) || [''])[0]
      const extra = /[{:(]\s*$/.test(currentLine) ? (language === 'javascript' ? '  ' : '    ') : ''
      if (leading || extra) {
        e.preventDefault()
        const insert = '\n' + leading + extra
        const next = code.slice(0, start) + insert + code.slice(el.selectionEnd)
        updateCode(next)
        requestAnimationFrame(() => {
          el.selectionStart = el.selectionEnd = start + insert.length
        })
      }
    }
  }

  const syncScroll = () => {
    if (!textareaRef.current) return
    const { scrollTop, scrollLeft } = textareaRef.current
    if (gutterRef.current) gutterRef.current.scrollTop = scrollTop
    if (highlightRef.current) {
      highlightRef.current.scrollTop = scrollTop
      highlightRef.current.scrollLeft = scrollLeft
    }
  }

  const statusMeta = (() => {
    if (running) return { label: 'Running…', cls: 'text-[#7BE6FF] border-[#49C8FF]/45 bg-[#0C2E3A]/80' }
    if (!result) return { label: 'Ready', cls: 'text-[#8EA2A6] border-white/[0.12] bg-white/[0.04]' }
    if (result.status === 'success') return { label: 'Executed • Exit 0', cls: 'text-[#85E6B3] border-[#51B983]/50 bg-[#143B2B]/80' }
    if (result.status === 'compile_error') return { label: 'Compile Error', cls: 'text-[#F5A09A] border-[#D65850]/55 bg-[#3A1918]/80' }
    if (result.status === 'timeout') return { label: 'Timed Out', cls: 'text-[#F0D194] border-[#D49D4A]/55 bg-[#362815]/80' }
    return { label: 'Runtime Error', cls: 'text-[#F5A09A] border-[#D65850]/55 bg-[#3A1918]/80' }
  })()

  const problemPane = (
    <div className="flex flex-col h-full min-h-0 bg-[#071013]/85">
      {/* Left Segmented Tabs */}
      <div className="px-3.5 pt-3 pb-2 border-b border-white/[0.08] flex items-center gap-1.5 shrink-0">
        {[
          { id: 'problem', label: 'Problem' },
          { id: 'approach', label: 'Approach' },
          { id: 'notes', label: noteText.trim() ? 'Notes •' : 'Notes' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setLeftTab(t.id)}
            className={[
              'px-2.5 py-1 rounded-[7px] text-[11px] font-medium border transition-colors cursor-pointer',
              leftTab === t.id
                ? 'bg-[#1D3539] border-[#DFD5B7]/45 text-[#F4ECE0]'
                : 'bg-transparent border-transparent text-[#8DA3A7] hover:text-white hover:bg-white/[0.05]',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto mobile-scroll p-4 space-y-4">
        {leftTab === 'problem' && (
          <>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="text-[10.5px] text-[#7FB8BA] font-medium uppercase tracking-[0.06em]">
                  {category?.name || question.categoryName}
                </span>
                <span className={`px-2 py-[2px] rounded-[5px] text-[9.5px] font-medium ${DIFF_BADGE[question.difficulty]}`}>
                  {question.difficulty}
                </span>
              </div>
              <h2 className="text-[18px] font-medium text-[#F0F5F6] leading-snug tracking-[-0.015em]">
                {question.name}
              </h2>
            </div>

            <div className="ri-inset-surface rounded-[12px] p-3.5">
              <div className="text-[10px] uppercase tracking-[0.07em] text-[#7C9599] mb-1.5">
                Problem Statement
              </div>
              <p className="text-[12.5px] leading-[1.6] text-[#CFDDE0]">
                {question.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="metric-card-surface rounded-[11px] px-3.5 py-2.5">
                <div className="text-[9.5px] uppercase tracking-[0.06em] text-[#7D9498]">Target Time</div>
                <div className="text-[17px] font-normal text-[#F1F5F6] mt-0.5 tabular-nums">
                  {question.time}
                </div>
              </div>
              <div className="metric-card-surface rounded-[11px] px-3.5 py-2.5">
                <div className="text-[9.5px] uppercase tracking-[0.06em] text-[#7D9498]">Target Space</div>
                <div className="text-[17px] font-normal text-[#9CE3DF] mt-0.5 tabular-nums">
                  {question.space}
                </div>
              </div>
            </div>

            <div className="ri-inset-surface rounded-[12px] p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] uppercase tracking-[0.07em] text-[#7C9599]">
                  Sample Stdin
                </span>
                <button
                  type="button"
                  onClick={() => {
                    updateStdin(getDefaultStdin(question))
                    setConsoleTab('stdin')
                    onNotice?.('Loaded sample stdin')
                  }}
                  className="text-[10px] text-[#7CC7C4] hover:text-[#DFD5B7] cursor-pointer"
                >
                  Load in Input →
                </button>
              </div>
              <pre className="font-mono text-[11.5px] text-[#DDE9EA] bg-[#04090B] border border-white/[0.06] rounded-[8px] px-3 py-2 whitespace-pre-wrap">
                {getDefaultStdin(question)}
              </pre>
            </div>

            <p className="text-[10.5px] leading-relaxed text-[#71878B]">
              Tip: Press <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[#CFE0E2] font-mono text-[9.5px]">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[#CFE0E2] font-mono text-[9.5px]">Enter</kbd> to run instantly. Your code auto-saves per language inside this browser.
            </p>
          </>
        )}

        {leftTab === 'approach' && (
          <div className="space-y-3.5">
            <div className="flex items-center gap-2">
              <RIAnalysisIcon className="w-[15px] h-[15px]" />
              <span className="text-[12.5px] font-medium text-[#E4EFF0]">
                Expected Optimal Approach
              </span>
            </div>
            <div className="sentiment-card-surface rounded-[13px] p-4">
              <p className="text-[12.5px] leading-[1.65] text-[#D7E4E6]">
                {question.approach}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="metric-card-surface rounded-[11px] px-3.5 py-2.5">
                <div className="text-[9.5px] uppercase tracking-[0.06em] text-[#7D9498]">Time</div>
                <div className="text-[16px] text-[#F1F5F6] mt-0.5">{question.time}</div>
              </div>
              <div className="metric-card-surface rounded-[11px] px-3.5 py-2.5">
                <div className="text-[9.5px] uppercase tracking-[0.06em] text-[#7D9498]">Space</div>
                <div className="text-[16px] text-[#9CE3DF] mt-0.5">{question.space}</div>
              </div>
            </div>
          </div>
        )}

        {leftTab === 'notes' && (
          <div className="flex flex-col h-full min-h-[260px] gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#9CB3B6]">Personal Notes & Edge Cases</span>
              <span className="text-[9.5px] text-[#6D8589]">Auto-saved</span>
            </div>
            <textarea
              value={noteText}
              onChange={(e) => updateNote(e.target.value)}
              placeholder="Write your intuition, mistakes to avoid, or revision takeaways..."
              className="flex-1 min-h-[240px] w-full rounded-[12px] bg-[#04090B] border border-white/[0.1] focus:border-[#6DB4B2]/65 p-3 text-[12.5px] leading-relaxed text-[#E7F0F1] placeholder-[#4E6468] outline-none resize-none"
            />
          </div>
        )}
      </div>
    </div>
  )

  const editorPane = (
    <div className="flex flex-col h-full min-h-0 bg-[#050A0D]">
      {/* Editor Controls Bar */}
      <div className="px-3 py-2 border-b border-white/[0.08] bg-[#081215]/95 flex items-center justify-between gap-2 flex-wrap shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {IDE_LANGUAGES.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setLanguage(l.id)
                setResult(null)
              }}
              className={[
                'px-2.5 py-1 rounded-[7px] text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap',
                language === l.id
                  ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                  : 'bg-white/[0.02] border-transparent text-[#8DA3A7] hover:text-white hover:bg-white/[0.06]',
              ].join(' ')}
            >
              {isDesktop ? l.label : l.short}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-full text-[9px] text-[#7D9EA2] border border-white/[0.08] bg-white/[0.03]">
            {langMeta.engine}
          </span>
          <button
            type="button"
            title="Decrease font size"
            onClick={() => setFontSize((s) => Math.max(11, s - 1))}
            className="hidden sm:flex w-6 h-6 rounded-[6px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-[#AFC2C5] text-[12px] items-center justify-center cursor-pointer"
          >
            −
          </button>
          <button
            type="button"
            title="Increase font size"
            onClick={() => setFontSize((s) => Math.min(18, s + 1))}
            className="hidden sm:flex w-6 h-6 rounded-[6px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-[#AFC2C5] text-[12px] items-center justify-center cursor-pointer"
          >
            +
          </button>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-2 py-1 rounded-[6px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-[10.5px] text-[#C8D8DA] cursor-pointer"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleResetCode}
            className="px-2 py-1 rounded-[6px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-[10.5px] text-[#C8D8DA] cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            disabled={running}
            onClick={handleRun}
            className="h-[28px] px-3.5 rounded-[7px] bg-gradient-to-r from-[#1D5A48] to-[#1D4E59] hover:from-[#246E58] hover:to-[#246270] border border-[#6CE2AC]/55 text-[11.5px] font-medium text-[#ECFDF5] flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-60 shadow-[0_0_16px_rgba(81,185,131,0.22)]"
          >
            <svg className="w-[10px] h-[10px]" viewBox="0 0 12 12" fill="currentColor">
              <path d="M2.5 1.5L10.5 6L2.5 10.5V1.5Z" />
            </svg>
            <span>{running ? 'Running…' : 'Run'}</span>
          </button>
        </div>
      </div>

      {/* Monospace Line-Numbered Syntax-Highlighted Editor */}
      <div className="relative flex-1 min-h-[220px] flex overflow-hidden bg-[#050A0D]">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-[44px] shrink-0 overflow-hidden py-3 pr-2.5 text-right font-mono select-none bg-[#04080A] border-r border-white/[0.06] text-[#4C6268]"
          style={{ fontSize: `${fontSize}px`, lineHeight: 1.58 }}
        >
          {Array.from({ length: lineCount }).map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        <div className="relative flex-1 min-w-0 h-full overflow-hidden">
          <pre
            ref={highlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 py-3 px-3.5 font-mono text-[#E4EEF0] overflow-hidden whitespace-pre"
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: 1.58,
              tabSize: language === 'javascript' ? 2 : 4,
            }}
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => updateCode(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            onScroll={syncScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`${langMeta.label} code editor`}
            className="relative z-10 block w-full h-full py-3 px-3.5 bg-transparent text-transparent caret-[#7FE3DC] selection:bg-[#2F6B75]/55 font-mono outline-none resize-none overflow-auto whitespace-pre"
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: 1.58,
              tabSize: language === 'javascript' ? 2 : 4,
            }}
          />
        </div>
      </div>
    </div>
  )

  const consolePane = (
    <div className="flex flex-col h-full min-h-0 bg-[#060D10] border-t border-white/[0.1]">
      <div className="px-3 py-2 border-b border-white/[0.07] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setConsoleTab('output')}
            className={[
              'px-2.5 py-1 rounded-[6px] text-[10.5px] font-medium cursor-pointer border transition-colors',
              consoleTab === 'output'
                ? 'bg-[#172C30] border-[#5CB7B2]/45 text-[#E8F3F4]'
                : 'border-transparent text-[#81999D] hover:text-white',
            ].join(' ')}
          >
            Output
          </button>
          <button
            type="button"
            onClick={() => setConsoleTab('stdin')}
            className={[
              'px-2.5 py-1 rounded-[6px] text-[10.5px] font-medium cursor-pointer border transition-colors',
              consoleTab === 'stdin'
                ? 'bg-[#172C30] border-[#5CB7B2]/45 text-[#E8F3F4]'
                : 'border-transparent text-[#81999D] hover:text-white',
            ].join(' ')}
          >
            Input (stdin)
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {result?.runtimeMs !== undefined && !running && (
            <span className="text-[10px] text-[#8EA6AA] tabular-nums">{result.runtimeMs} ms</span>
          )}
          <span className={`px-2 py-[2px] rounded-full border text-[9.5px] font-medium ${statusMeta.cls}`}>
            {statusMeta.label}
          </span>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto mobile-scroll p-3 font-mono text-[12px]">
        {consoleTab === 'stdin' ? (
          <textarea
            value={stdin}
            onChange={(e) => updateStdin(e.target.value)}
            spellCheck={false}
            placeholder="Custom test input passed to stdin / readLine()..."
            className="w-full h-full min-h-[110px] rounded-[8px] bg-[#030709] border border-white/[0.1] focus:border-[#5CB7B2]/60 p-2.5 text-[#E2ECEE] placeholder-[#4B6165] outline-none resize-none"
          />
        ) : running ? (
          <div className="flex items-center gap-2.5 text-[#88D8EC] py-4">
            <span className="w-4 h-4 rounded-full border-2 border-[#4BC2BD]/30 border-t-[#7FE3DC] animate-spin" />
            <span>
              {language === 'javascript'
                ? 'Executing in local sandbox…'
                : `Compiling & running on ${langMeta.engine}…`}
            </span>
          </div>
        ) : !result ? (
          <div className="text-[#698084] py-4 text-[11.5px]">
            Click <span className="text-[#85E6B3]">Run</span> (or press <span className="text-[#CFE0E2]">Ctrl+Enter</span>) to execute your {langMeta.label} code.
          </div>
        ) : (
          <div className="space-y-2.5">
            {result.stdout && (
              <div>
                <div className="text-[9.5px] uppercase tracking-[0.06em] text-[#6E888C] mb-1">
                  Stdout
                </div>
                <pre className="whitespace-pre-wrap break-words rounded-[8px] bg-[#030709] border border-white/[0.08] px-3 py-2 text-[#E5F2F0] leading-relaxed">
                  {result.stdout}
                </pre>
              </div>
            )}
            {result.stderr && (
              <div>
                <div className="text-[9.5px] uppercase tracking-[0.06em] text-[#DF857E] mb-1">
                  Errors / Diagnostics
                </div>
                <pre className="whitespace-pre-wrap break-words rounded-[8px] bg-[#1F0E0E]/90 border border-[#D65850]/40 px-3 py-2 text-[#F5B0AB] leading-relaxed">
                  {result.stderr}
                </pre>
              </div>
            )}
            {!result.stdout && !result.stderr && (
              <div className="text-[#8DA6AA] py-2">(Program finished with no output.)</div>
            )}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020507]/90 backdrop-blur-[5px] flex items-center justify-center p-0 lg:p-3.5"
      role="dialog"
      aria-modal="true"
      aria-label={`Code Playground — ${question.name}`}
    >
      <div className="w-full h-full lg:max-w-[1440px] lg:rounded-[18px] right-panel-surface flex flex-col overflow-hidden safe-bottom">
        {/* Top IDE Header */}
        <header className="px-3 sm:px-4 h-[52px] border-b border-white/[0.1] bg-[#091518]/95 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="h-[30px] px-2.5 rounded-[8px] border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.1] text-[11px] text-[#DCE8EA] flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>←</span>
              <span className="hidden sm:inline">Graph</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="text-[13px] sm:text-[14px] font-medium text-[#F0F5F6] truncate">
                  {question.name}
                </h1>
                <span className={`hidden md:inline-flex px-2 py-[2px] rounded-[4px] text-[9px] font-medium shrink-0 ${DIFF_BADGE[question.difficulty]}`}>
                  {question.difficulty}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Compact Status Selector */}
            <div className="hidden sm:flex items-center p-0.5 rounded-[8px] bg-[#050C0F] border border-white/[0.09]">
              {STATUS_OPTS.map((opt) => {
                const active = questionStatus === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSetQuestionStatus(question.id, opt.id)}
                    className={[
                      'px-2 py-1 rounded-[6px] text-[10px] font-medium flex items-center gap-1.5 border transition-colors cursor-pointer',
                      active ? opt.cls : 'border-transparent text-[#7E9498] hover:text-white',
                    ].join(' ')}
                  >
                    <span className="w-[5.5px] h-[5.5px] rounded-full" style={{ backgroundColor: opt.dot }} />
                    <span>{opt.label}</span>
                  </button>
                )
              })}
            </div>

            {question.verifiedUrl && (
              <a
                href={question.verifiedUrl}
                target="_blank"
                rel="noreferrer"
                title={`Open on ${question.platform}`}
                className="h-[30px] px-2.5 rounded-[8px] border border-white/[0.12] bg-white/[0.04] hover:border-[#DFD5B7]/45 text-[10.5px] text-[#DCE8EA] flex items-center gap-1 shrink-0"
              >
                <span className="hidden sm:inline">{question.platform}</span>
                <ExternalLinkIcon className="w-[11px] h-[11px]" />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close code playground"
              className="w-[30px] h-[30px] rounded-[8px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.1] text-[#B7C7C9] hover:text-white flex items-center justify-center text-[18px] leading-none cursor-pointer"
            >
              ×
            </button>
          </div>
        </header>

        {/* Mobile Status Row + 3-Tab Switcher (< lg) */}
        {!isDesktop && (
          <div className="px-3 py-2 border-b border-white/[0.08] bg-[#071114] flex flex-col gap-2 shrink-0">
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-[9px] bg-[#040A0D] border border-white/[0.08]">
              {[
                { id: 'problem', label: 'Problem' },
                { id: 'code', label: 'Code' },
                { id: 'output', label: result ? 'Output •' : 'Output' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMobilePane(t.id)}
                  className={[
                    'py-1.5 rounded-[7px] text-[11px] font-medium cursor-pointer border transition-colors',
                    mobilePane === t.id
                      ? 'bg-[#1D3539] border-[#DFD5B7]/45 text-[#F4ECE0]'
                      : 'border-transparent text-[#859B9F]',
                  ].join(' ')}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {STATUS_OPTS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetQuestionStatus(question.id, opt.id)}
                  className={[
                    'py-1 rounded-[6px] text-[9.5px] font-medium flex items-center justify-center gap-1 border cursor-pointer',
                    questionStatus === opt.id
                      ? opt.cls
                      : 'bg-white/[0.02] border-white/[0.07] text-[#7D9397]',
                  ].join(' ')}
                >
                  <span className="w-[5px] h-[5px] rounded-full" style={{ backgroundColor: opt.dot }} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Workspace Body */}
        {isDesktop ? (
          <div className="flex-1 min-h-0 grid grid-cols-12">
            {/* Left Problem / Approach / Notes Pane */}
            <div className="col-span-5 xl:col-span-4 min-h-0 border-r border-white/[0.1] overflow-hidden">
              {problemPane}
            </div>

            {/* Right Editor + Output Split */}
            <div className="col-span-7 xl:col-span-8 min-h-0 flex flex-col overflow-hidden">
              <div className="flex-[1.6] min-h-0 overflow-hidden">{editorPane}</div>
              <div className="h-[220px] shrink-0 overflow-hidden">{consolePane}</div>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-hidden">
            {mobilePane === 'problem' && problemPane}
            {mobilePane === 'code' && editorPane}
            {mobilePane === 'output' && consolePane}
          </div>
        )}
      </div>
    </div>
  )
}
