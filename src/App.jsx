import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AccountModal } from './components/AccountModal'
import { AIChatDrawer } from './components/AIChatDrawer'
import { AIInput } from './components/AIInput'
import { CodePlaygroundModal } from './components/CodePlaygroundModal'
import { DetailPanel } from './components/DetailPanel'
import {
  BrandLogoIcon,
  ChevronDownIcon,
  DocumentSparkleIcon,
  FilterFunnelIcon,
  GraphNodesIcon,
  HamburgerIcon,
  HierarchyIcon,
  MinusIcon,
  MoonCircleIcon,
  PlusIcon,
  SearchIcon,
  SortDownIcon,
} from './components/Icons'
import { LoginPage } from './components/LoginPage'
import {
  CommandSearchModal,
  NavigationDrawer,
  StudyBriefModal,
  StudyPlanModal,
  TopicDetailsModal,
} from './components/Modals'
import { PolicyGraph } from './components/PolicyGraph'
import { ToolbarButton } from './components/ToolbarButton'
import {
  AI_AGENTS,
  DATA_SOURCES,
  DSA_CATEGORIES,
  getCategoryStats,
  getGlobalStats,
  getScopedStorageKeys,
  getStatus,
  loadJsonStorage,
  removeJsonStorage,
  saveJsonStorage,
} from './data/dsaData'
import {
  executeVoiceCommand,
  extractWakeCommand,
  getSpeechRecognitionCtor,
  isVoiceSupported,
  playWakeChime,
  speakJarvis,
  stopSpeaking,
} from './utils/jarvisVoice'
import {
  buildProfileFromUser,
  deleteCloudUserData,
  fetchCloudUserBundle,
  isSupabaseConfigured,
  signOutSupabase,
  supabase,
  upsertCloudProfile,
  upsertCloudProgress,
} from './lib/supabase'
import {
  formatCompactCount,
  getInitialSiteStats,
  recordAccountEngagement,
  recordVisitAndFetchStats,
  refreshAccountMetrics,
} from './utils/siteStats'
import { useIsDesktop } from './utils/useIsDesktop'
import {
  clearSession,
  getAvatarPalette,
  getInitials,
  loadSession,
  saveSession,
} from './utils/userAuth'

const NEXT_STATUS = {
  not_started: 'in_progress',
  in_progress: 'completed',
  completed: 'not_started',
}

const STATUS_LABEL = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
}

function DashboardWorkspace({
  accountId,
  activeAccount,
  isGuest,
  initialCloudData = null,
  siteStats,
  trackEngagement,
  onProfileUpdated,
  onOpenAuthPage,
  onSignOut,
  onDeleteCloudData,
}) {
  const isCloud = Boolean(activeAccount?.isCloud && !isGuest)
  const storageKeys = useMemo(() => getScopedStorageKeys(accountId), [accountId])
  const isDesktop = useIsDesktop()
  const [mobileTab, setMobileTab] = useState('roadmap') // 'roadmap' | 'details'
  const [syncStatus, setSyncStatus] = useState(isCloud ? 'synced' : 'idle')
  const [headerAvatarErr, setHeaderAvatarErr] = useState(false)

  const readScopedObj = (key) => {
    const data = loadJsonStorage(key, {})
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {}
  }

  // Load persisted preferences once on mount (cloud first when signed in, else localStorage)
  const initialPrefs = useMemo(() => {
    if (isCloud && initialCloudData?.prefs && typeof initialCloudData.prefs === 'object') {
      return initialCloudData.prefs
    }
    return readScopedObj(storageKeys.prefs)
  }, [isCloud, initialCloudData, storageKeys.prefs])

  // Persistent DSA question progress map + completion date history
  const [progressMap, setProgressMap] = useState(() => {
    if (isCloud && initialCloudData?.progress_map && typeof initialCloudData.progress_map === 'object') {
      return initialCloudData.progress_map
    }
    return readScopedObj(storageKeys.progress)
  })
  const [historyMap, setHistoryMap] = useState(() => {
    if (isCloud && initialCloudData?.history_map && typeof initialCloudData.history_map === 'object') {
      return initialCloudData.history_map
    }
    return readScopedObj(storageKeys.history)
  })

  useEffect(() => {
    saveJsonStorage(storageKeys.progress, progressMap)
  }, [storageKeys.progress, progressMap])

  useEffect(() => {
    saveJsonStorage(storageKeys.history, historyMap)
  }, [storageKeys.history, historyMap])

  // Sync progress across multiple open tabs automatically
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === storageKeys.progress) setProgressMap(readScopedObj(storageKeys.progress))
      if (e.key === storageKeys.history) setHistoryMap(readScopedObj(storageKeys.history))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [storageKeys.progress, storageKeys.history])

  const stampHistory = (qId, nextStatus) => {
    const now = new Date()
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    setHistoryMap((prev) => {
      if (nextStatus === 'completed') {
        if (prev[qId]) return prev
        return { ...prev, [qId]: key }
      }
      if (!prev[qId]) return prev
      const copy = { ...prev }
      delete copy[qId]
      return copy
    })
  }

  // Core graph selection state: starts collapsed showing ONLY JARVIS orb!
  const [roadmapExpanded, setRoadmapExpanded] = useState(false)
  const [selectedCategoryId, setSelectedCategoryId] = useState(null)
  const [selectedQuestionId, setSelectedQuestionId] = useState(null)
  const [panelMode, setPanelMode] = useState('jarvis') // 'category' | 'question' | 'jarvis'

  // Graph toolbar controls (persisted across refresh!)
  const [viewMode, setViewMode] = useState(initialPrefs.viewMode || 'network')
  const [zoom, setZoom] = useState(1)
  const [filterStatus, setFilterStatus] = useState(initialPrefs.filterStatus || 'all')
  const [filterDifficulty, setFilterDifficulty] = useState(initialPrefs.filterDifficulty || 'all')
  const [sortMode, setSortMode] = useState(initialPrefs.sortMode || 'default')
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false)
  const [sortPopoverOpen, setSortPopoverOpen] = useState(false)

  // Theme & overlays (persisted across refresh!)
  const [theme, setTheme] = useState(initialPrefs.theme || 'teal')
  const [studyPlan, setStudyPlan] = useState(initialPrefs.studyPlan || { dailyPace: 3, focusDiff: 'Balanced' })
  const [navOpen, setNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)

  // Modals
  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [playgroundOpen, setPlaygroundOpen] = useState(false)
  const [topicModalOpen, setTopicModalOpen] = useState(false)
  const [topicModalFilter, setTopicModalFilter] = useState('all')
  const [planModalOpen, setPlanModalOpen] = useState(false)
  const [briefModalOpen, setBriefModalOpen] = useState(false)

  // AI Assistant state (chat messages, selected agent, sources persisted across refresh!)
  const [prompt, setPrompt] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState(() => {
    if (isCloud && Array.isArray(initialCloudData?.chat_messages)) {
      return initialCloudData.chat_messages
    }
    const localChat = loadJsonStorage(storageKeys.chat, [])
    return Array.isArray(localChat) ? localChat : []
  })
  const [activeAgent, setActiveAgent] = useState(
    () => AI_AGENTS.find((a) => a.id === initialPrefs.activeAgentId) || AI_AGENTS[0]
  )
  const [sources, setSources] = useState(() => {
    if (Array.isArray(initialPrefs.enabledSources)) {
      return DATA_SOURCES.map((s) => ({
        ...s,
        enabled: initialPrefs.enabledSources.includes(s.id),
      }))
    }
    return DATA_SOURCES
  })

  useEffect(() => {
    saveJsonStorage(storageKeys.chat, chatMessages.slice(-40))
  }, [storageKeys.chat, chatMessages])

  const [toast, setToast] = useState(null)

  const avatarPalette = getAvatarPalette(isGuest ? 'slate' : activeAccount?.avatarColor)
  const displayInitials = isGuest ? 'G' : getInitials(activeAccount?.name)
  const displayShortName = isGuest
    ? 'Guest'
    : (activeAccount?.name || activeAccount?.username || 'User').split(/\s+/)[0].slice(0, 10)

  // Always-on "Hey Jarvis" hands-free voice assistant state
  const [voiceState, setVoiceState] = useState('idle') // 'idle' | 'listening' | 'speaking'
  const [wakeArmed, setWakeArmed] = useState(false)
  const [voiceMuted, setVoiceMuted] = useState(Boolean(initialPrefs.voiceMuted))

  // Persist user preferences automatically on every change
  const currentPrefs = useMemo(
    () => ({
      theme,
      viewMode,
      filterStatus,
      filterDifficulty,
      sortMode,
      voiceMuted,
      studyPlan,
      activeAgentId: activeAgent?.id,
      enabledSources: sources.filter((s) => s.enabled).map((s) => s.id),
    }),
    [theme, viewMode, filterStatus, filterDifficulty, sortMode, voiceMuted, studyPlan, activeAgent, sources]
  )

  useEffect(() => {
    saveJsonStorage(storageKeys.prefs, currentPrefs)
  }, [storageKeys.prefs, currentPrefs])

  // Debounced cloud sync to Supabase Postgres (public.user_progress)
  const cloudHydratedRef = useRef(false)
  useEffect(() => {
    if (!isCloud || !activeAccount?.id) return
    if (!cloudHydratedRef.current) {
      cloudHydratedRef.current = true
      return
    }
    setSyncStatus('syncing')
    const timer = window.setTimeout(async () => {
      const { error } = await upsertCloudProgress(activeAccount.id, {
        progressMap,
        historyMap,
        prefs: currentPrefs,
        chatMessages,
      })
      setSyncStatus(error ? 'error' : 'synced')
    }, 650)
    return () => window.clearTimeout(timer)
  }, [isCloud, activeAccount?.id, progressMap, historyMap, currentPrefs, chatMessages])
  const [voiceHud, setVoiceHud] = useState(null) // { heard, reply }
  const recognitionRef = useRef(null)
  const voiceCtxRef = useRef(null)
  const wakeArmedRef = useRef(false)
  const userPausedRef = useRef(false)
  const awaitingCommandRef = useRef(false)
  const speakingRef = useRef(false)
  const voiceMutedRef = useRef(false)
  const awaitTimerRef = useRef(null)
  const restartTimerRef = useRef(null)
  const netRetryRef = useRef(0)
  const forceUsLangRef = useRef(false)
  const [speechBlocked, setSpeechBlocked] = useState(false)
  const lastCommandRef = useRef({ text: '', at: 0 })
  const voiceSupported = useMemo(() => isVoiceSupported(), [])

  useEffect(() => {
    voiceMutedRef.current = voiceMuted
  }, [voiceMuted])

  const showNotice = (msg) => {
    setToast(msg)
    window.clearTimeout(window.__controlToastTimer)
    window.__controlToastTimer = window.setTimeout(() => setToast(null), 2400)
  }

  const closeTopPopovers = () => {
    setFilterPopoverOpen(false)
    setSortPopoverOpen(false)
    setProfileMenuOpen(false)
  }

  const selectedCategory = useMemo(
    () => DSA_CATEGORIES.find((c) => c.id === selectedCategoryId) || DSA_CATEGORIES[2],
    [selectedCategoryId]
  )

  const selectedQuestion = useMemo(() => {
    if (!selectedQuestionId) return null
    for (const cat of DSA_CATEGORIES) {
      const found = cat.questions.find((q) => q.id === selectedQuestionId)
      if (found) return found
    }
    return null
  }, [selectedQuestionId])

  const catStats = useMemo(
    () => getCategoryStats(selectedCategory, progressMap),
    [selectedCategory, progressMap]
  )
  const globalStats = useMemo(() => getGlobalStats(progressMap), [progressMap])

  // Search catalog across all 18 topics + all questions
  const searchCatalog = useMemo(() => {
    const list = []
    DSA_CATEGORIES.forEach((cat) => {
      list.push({
        type: 'category',
        key: `cat-${cat.id}`,
        id: cat.id,
        title: cat.name,
        subtitle: `DSA Topic • ${cat.questions.length} questions`,
        badge: `${cat.questions.length}`,
      })
      cat.questions.forEach((q) => {
        list.push({
          type: 'question',
          key: `q-${q.id}`,
          id: q.id,
          categoryId: cat.id,
          question: q,
          title: q.name,
          subtitle: `${cat.name} • ${q.time} / ${q.space}`,
          badge: q.difficulty,
        })
      })
    })
    return list
  }, [])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return searchCatalog.filter((i) => i.type === 'category').slice(0, 12)
    return searchCatalog
      .filter(
        (i) =>
          i.title.toLowerCase().includes(q) || i.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 24)
  }, [searchCatalog, searchQuery])

  const handleSelectCategory = (catId) => {
    closeTopPopovers()
    trackEngagement()
    setRoadmapExpanded(true)
    setSelectedCategoryId(catId)
    setSelectedQuestionId(null)
    setPanelMode('category')
  }

  const handleSelectQuestion = (question) => {
    closeTopPopovers()
    trackEngagement()
    setRoadmapExpanded(true)
    setSelectedCategoryId(question.categoryId)
    setSelectedQuestionId(question.id)
    setPanelMode('question')
    setPlaygroundOpen(true)
    if (!isDesktop) setMobileTab('details')
  }

  const handleSelectRootNode = () => {
    closeTopPopovers()
    trackEngagement()
    if (!roadmapExpanded) {
      setRoadmapExpanded(true)
      setSelectedCategoryId(null)
      setSelectedQuestionId(null)
      setPanelMode('jarvis')
      if (!isDesktop) setMobileTab('roadmap')
      showNotice('JARVIS activated — 18 DSA topics expanded')
    } else {
      setRoadmapExpanded(false)
      setSelectedCategoryId(null)
      setSelectedQuestionId(null)
      setPanelMode('jarvis')
      setMobileTab('roadmap')
      showNotice('Roadmap collapsed to JARVIS core')
    }
  }

  const handleSetQuestionStatus = (qId, nextStatus) => {
    trackEngagement()
    setProgressMap((prev) => ({ ...prev, [qId]: nextStatus }))
    stampHistory(qId, nextStatus)
    showNotice(`Marked as ${STATUS_LABEL[nextStatus]}`)
  }

  const handleCycleQuestionStatus = (qId) => {
    trackEngagement()
    setProgressMap((prev) => {
      const next = NEXT_STATUS[prev[qId] || 'not_started']
      stampHistory(qId, next)
      showNotice(`Status: ${STATUS_LABEL[next]}`)
      return { ...prev, [qId]: next }
    })
  }

  const handlePromptSubmit = (text) => {
    trackEngagement()
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text, time }
    // Run the same JARVIS command engine for typed commands too (works 100% offline!)
    const { reply } = executeVoiceCommand(text, {
      ...voiceCtxRef.current,
      // Avoid double-appending chat messages from the AI fallback branch
      appendChatMessage: () => {},
    })
    const aiMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      agent: activeAgent.name,
      text: reply,
      time,
    }
    setChatMessages((prev) => [...prev, userMsg, aiMsg])
    setChatOpen(true)
    setPrompt('')
    speakJarvis(reply, {
      muted: voiceMutedRef.current,
      onStart: () => {
        speakingRef.current = true
        setVoiceState('speaking')
      },
      onEnd: () => {
        speakingRef.current = false
        setVoiceState('idle')
      },
    })
  }

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: isGuest ? { mode: 'guest' } : { name: activeAccount?.name, username: activeAccount?.username, goal: activeAccount?.goal },
      overall: globalStats,
      progressMap,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `jarvis-dsa-progress-${isGuest ? 'guest' : activeAccount?.username || 'user'}.json`
    a.click()
    URL.revokeObjectURL(url)
    setProfileMenuOpen(false)
    showNotice('Exported progress JSON')
  }

  const handleResetProgress = () => {
    const label = isGuest ? 'Guest' : activeAccount?.name || 'this account'
    const confirmed = window.confirm(
      `Reset ALL saved DSA progress, history, study plan, and chat history for ${label}? This cannot be undone.`
    )
    if (!confirmed) return
    removeJsonStorage(storageKeys.progress)
    removeJsonStorage(storageKeys.history)
    removeJsonStorage(storageKeys.prefs)
    removeJsonStorage(storageKeys.chat)
    setProgressMap({})
    setHistoryMap({})
    setChatMessages([])
    setStudyPlan({ dailyPace: 3, focusDiff: 'Balanced' })
    setTheme('teal')
    setVoiceMuted(false)
    setActiveAgent(AI_AGENTS[0])
    setSources(DATA_SOURCES)
    setFilterStatus('all')
    setFilterDifficulty('all')
    setSortMode('default')
    setZoom(1)
    setViewMode('network')
    setRoadmapExpanded(false)
    setSelectedCategoryId(null)
    setSelectedQuestionId(null)
    setPanelMode('jarvis')
    setProfileMenuOpen(false)
    showNotice('All saved progress reset')
  }

  // Keep fresh state/actions available to Web Speech API callbacks
  voiceCtxRef.current = {
    selectedCategoryId,
    selectedCategory,
    selectedQuestion,
    progressMap,
    activeAgent,
    setRoadmapExpanded,
    setSelectedCategoryId,
    setSelectedQuestionId,
    setPanelMode,
    selectCategory: handleSelectCategory,
    selectQuestion: handleSelectQuestion,
    setQuestionStatus: handleSetQuestionStatus,
    setViewMode,
    zoomIn: () => setZoom((z) => Math.min(1.24, Number((z + 0.08).toFixed(2)))),
    zoomOut: () => setZoom((z) => Math.max(0.76, Number((z - 0.08).toFixed(2)))),
    resetZoom: () => setZoom(1),
    toggleTheme: () => setTheme((t) => (t === 'teal' ? 'midnight' : 'teal')),
    openStudyPlan: () => setPlanModalOpen(true),
    openBrief: () => setBriefModalOpen(true),
    openSearch: () => setSearchOpen(true),
    openTopicModal: () => {
      setTopicModalFilter('all')
      setTopicModalOpen(true)
    },
    backToCategory: () => {
      setSelectedQuestionId(null)
      setPanelMode('category')
    },
    setFilterDifficulty,
    setFilterStatus,
    clearFilters: () => {
      setFilterStatus('all')
      setFilterDifficulty('all')
    },
    setSortMode,
    appendChatMessage: (userText, replyText) => {
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      setChatMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: userText, time },
        { id: `a-${Date.now() + 1}`, role: 'assistant', agent: activeAgent.name, text: replyText, time },
      ])
      setRoadmapExpanded(true)
      setChatOpen(true)
    },
  }

  const runSpokenCommand = useCallback((spokenCommand, heardLabel) => {
    const now = Date.now()
    const key = spokenCommand.toLowerCase().trim()
    if (!key) return
    if (lastCommandRef.current.text === key && now - lastCommandRef.current.at < 1400) return
    lastCommandRef.current = { text: key, at: now }

    awaitingCommandRef.current = false
    window.clearTimeout(awaitTimerRef.current)
    trackEngagement()

    const { reply } = executeVoiceCommand(spokenCommand, voiceCtxRef.current)
    setVoiceHud({ heard: heardLabel || spokenCommand, reply })

    speakingRef.current = true
    speakJarvis(reply, {
      muted: voiceMutedRef.current,
      onStart: () => {
        speakingRef.current = true
        setVoiceState('speaking')
      },
      onEnd: () => {
        speakingRef.current = false
        setVoiceState('idle')
        window.clearTimeout(window.__jarvisHudTimer)
        window.__jarvisHudTimer = window.setTimeout(() => setVoiceHud(null), 4200)
      },
    })

    if (voiceMutedRef.current) {
      speakingRef.current = false
      setVoiceState('idle')
      window.clearTimeout(window.__jarvisHudTimer)
      window.__jarvisHudTimer = window.setTimeout(() => setVoiceHud(null), 4200)
    }
  }, [trackEngagement])

  const stopWakeListener = useCallback(() => {
    wakeArmedRef.current = false
    awaitingCommandRef.current = false
    window.clearTimeout(awaitTimerRef.current)
    window.clearTimeout(restartTimerRef.current)
    setWakeArmed(false)
    setVoiceState('idle')
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null
        recognitionRef.current.stop()
      } catch {
        // ignore
      }
      recognitionRef.current = null
    }
  }, [])

  const startWakeListener = useCallback(
    (showToastOnFail = false) => {
      const SpeechRec = getSpeechRecognitionCtor()
      if (!SpeechRec) {
        if (showToastOnFail) {
          showNotice('Voice recognition not supported in this browser (try Chrome or Edge)')
        }
        return
      }
      if (recognitionRef.current) return

      wakeArmedRef.current = true

      const rec = new SpeechRec()
      // Prefer browser English locale; automatically fall back to en-US if a locale triggers a network error
      const browserLang = navigator.language || ''
      rec.lang = forceUsLangRef.current
        ? 'en-US'
        : /^en/i.test(browserLang)
          ? browserLang
          : 'en-US'
      rec.continuous = true
      rec.interimResults = true
      rec.maxAlternatives = 3
      recognitionRef.current = rec

      let interimExecTimer = null

      const scheduleCommand = (commandText, fullHeard, delayMs = 680) => {
        window.clearTimeout(interimExecTimer)
        interimExecTimer = window.setTimeout(() => {
          if (speakingRef.current) return
          const cleaned = commandText.trim()
          if (!cleaned) return
          runSpokenCommand(cleaned, fullHeard)
        }, delayMs)
      }

      rec.onstart = () => {
        netRetryRef.current = 0
        setSpeechBlocked(false)
        setWakeArmed(true)
      }

      // Also check whether speech happened in the combined interim execution helper
      rec.onresult = (event) => {
        // Ignore JARVIS's own spoken output to prevent echo loops
        if (speakingRef.current) return

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          // Inspect all alternatives (helps when Chrome ranks "Jarvis" as #2 alternative!)
          let bestTranscript = (result[0]?.transcript || '').trim()
          let wakeHit = null
          for (let a = 0; a < result.length; a++) {
            const alt = (result[a]?.transcript || '').trim()
            const check = extractWakeCommand(alt)
            if (check.matched) {
              bestTranscript = alt
              wakeHit = check
              break
            }
          }
          if (!bestTranscript) continue

          // Case A: Already woke up by "Hey Jarvis" -> waiting for command!
          if (awaitingCommandRef.current) {
            setVoiceHud({ heard: bestTranscript, reply: null })
            const stripped = wakeHit ? wakeHit.command : bestTranscript
            if (stripped.trim()) {
              if (result.isFinal) {
                window.clearTimeout(interimExecTimer)
                runSpokenCommand(stripped.trim(), bestTranscript)
              } else {
                // Fast Siri-like response after brief pause even before Chrome flips isFinal
                scheduleCommand(stripped.trim(), bestTranscript, 720)
              }
            }
            continue
          }

          // Case B: Passive standby -> listen silently for "Hey Jarvis"
          if (wakeHit?.matched) {
            if (wakeHit.command && wakeHit.command.length >= 2) {
              setVoiceState('listening')
              setVoiceHud({ heard: bestTranscript, reply: null })
              if (result.isFinal) {
                window.clearTimeout(interimExecTimer)
                playWakeChime()
                runSpokenCommand(wakeHit.command, bestTranscript)
              } else {
                // Trigger smoothly after ~750ms pause even if Chrome delays isFinal
                scheduleCommand(wakeHit.command, bestTranscript, 760)
              }
            } else if (result.isFinal) {
              // Two-step Siri style: "Hey Jarvis" -> chime -> wait 7s for command
              window.clearTimeout(interimExecTimer)
              playWakeChime()
              awaitingCommandRef.current = true
              setVoiceState('listening')
              setVoiceHud({ heard: 'Hey Jarvis', reply: 'Listening… say a command' })
              window.clearTimeout(awaitTimerRef.current)
              awaitTimerRef.current = window.setTimeout(() => {
                awaitingCommandRef.current = false
                setVoiceState('idle')
                setVoiceHud(null)
              }, 7000)
            } else {
              setVoiceState('listening')
              setVoiceHud({ heard: bestTranscript, reply: null })
            }
          }
        }
      }

      rec.onerror = (err) => {
        if (err.error === 'not-allowed' || err.error === 'service-not-allowed') {
          userPausedRef.current = true
          stopWakeListener()
          if (showToastOnFail) {
            showNotice('Microphone access denied — allow mic in browser address bar')
          }
          return
        }
        if (err.error === 'audio-capture') {
          userPausedRef.current = true
          stopWakeListener()
          showNotice('No microphone detected — check your audio input device')
          return
        }
        if (err.error === 'network') {
          netRetryRef.current += 1
          // First retry falls back to en-US (some locales trigger network errors on Chrome)
          if (netRetryRef.current === 1 && !forceUsLangRef.current) {
            forceUsLangRef.current = true
            return
          }
          // After 2 failed attempts (e.g., embedded browser/Brave/offline blocking cloud STT),
          // stop spamming retries cleanly and keep typed/local command bar working.
          if (netRetryRef.current >= 2) {
            userPausedRef.current = true
            setSpeechBlocked(true)
            stopWakeListener()
            setVoiceHud({
              heard: 'Speech server unreachable',
              reply: 'Open in Chrome/Edge (with internet) for mic, or type commands in Search/AI bar.',
            })
            window.clearTimeout(window.__jarvisHudTimer)
            window.__jarvisHudTimer = window.setTimeout(() => setVoiceHud(null), 6000)
          }
        }
      }

      rec.onend = () => {
        window.clearTimeout(interimExecTimer)
        recognitionRef.current = null
        if (!wakeArmedRef.current || userPausedRef.current) return
        // Back off gently on network retries instead of hammering Chrome's speech server
        const delay = netRetryRef.current > 0 ? 1800 : 350
        window.clearTimeout(restartTimerRef.current)
        restartTimerRef.current = window.setTimeout(() => {
          if (wakeArmedRef.current && !userPausedRef.current && !recognitionRef.current) {
            startWakeListener(false)
          }
        }, delay)
      }

      try {
        rec.start()
      } catch {
        recognitionRef.current = null
        setWakeArmed(false)
        wakeArmedRef.current = false
      }
    },
    [runSpokenCommand, stopWakeListener]
  )

  const handleToggleVoice = useCallback(() => {
    if (!getSpeechRecognitionCtor()) {
      showNotice('Voice recognition not supported in this browser (try Chrome or Edge)')
      return
    }
    if (wakeArmedRef.current) {
      userPausedRef.current = true
      stopSpeaking()
      stopWakeListener()
      setVoiceHud(null)
      showNotice('Hands-free "Hey Jarvis" paused')
    } else {
      userPausedRef.current = false
      netRetryRef.current = 0
      setSpeechBlocked(false)
      startWakeListener(true)
      playWakeChime()
      showNotice('Hands-free active — say "Hey Jarvis..." anytime')
    }
  }, [startWakeListener, stopWakeListener])

  // Auto-arm "Hey Jarvis" on load if mic permission is already granted;
  // otherwise silently arm on the user's very first interaction anywhere on the page!
  useEffect(() => {
    if (!voiceSupported) return
    let cancelled = false

    const tryAutoArm = () => {
      if (cancelled || userPausedRef.current || wakeArmedRef.current) return
      startWakeListener(false)
    }

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' })
        .then((status) => {
          if (cancelled) return
          if (status.state === 'granted') {
            tryAutoArm()
          }
        })
        .catch(() => {})
    }

    const onFirstGesture = (e) => {
      if (e.target?.closest?.('[data-voice-toggle]')) return
      if (userPausedRef.current || wakeArmedRef.current) return
      startWakeListener(false)
    }
    window.addEventListener('pointerdown', onFirstGesture, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('pointerdown', onFirstGesture)
    }
  }, [voiceSupported, startWakeListener])

  // Keyboard shortcut: press M outside inputs to toggle hands-free "Hey Jarvis"
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault()
        handleToggleVoice()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleToggleVoice])

  // Clean up speech recognition & synthesis on unmount
  useEffect(() => {
    return () => {
      stopWakeListener()
      stopSpeaking()
    }
  }, [stopWakeListener])

  const activeFilterCount =
    (filterStatus !== 'all' ? 1 : 0) + (filterDifficulty !== 'all' ? 1 : 0)

  return (
    <div
      className={`dashboard-canvas select-none ${theme === 'midnight' ? 'theme-midnight' : ''}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeTopPopovers()
      }}
    >
      <div className="dashboard-vignette" />

      {/* Top Navigation Bar */}
      <header className="absolute top-0 left-0 right-0 z-40 h-[56px] lg:h-[66px] px-3 lg:px-5 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 lg:gap-3.5 pointer-events-auto min-w-0">
          <button
            type="button"
            aria-label="Open DSA topics drawer"
            onClick={() => {
              closeTopPopovers()
              setNavOpen(true)
            }}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#A9B8BA] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
          >
            <HamburgerIcon className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={handleSelectRootNode}
            className="flex items-center gap-2 lg:gap-2.5 text-left cursor-pointer min-w-0"
            title="View overall DSA roadmap summary"
          >
            <BrandLogoIcon className="w-[26px] h-[26px] lg:w-[30px] lg:h-[30px] shrink-0" />
            <span className="text-[13.5px] lg:text-[14.5px] font-semibold text-[#F0E9DC] tracking-[0.01em] leading-none truncate">
              DSA Roadmap
            </span>
          </button>
        </div>

        {/* Centered Toolbar Controls (Desktop lg+) */}
        <nav
          aria-label="Graph toolbar"
          className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-2 pointer-events-auto"
        >
          <div className="toolbar-capsule rounded-[9px] p-[2px] flex items-center gap-[2px]">
            <ToolbarButton
              grouped
              active={viewMode === 'network'}
              title="Curved arc layout"
              onClick={() => {
                setViewMode('network')
                showNotice('Curved arc layout active')
              }}
            >
              <GraphNodesIcon className="w-[17px] h-[17px]" />
            </ToolbarButton>
            <ToolbarButton
              grouped
              active={viewMode === 'hierarchy'}
              title="Structured hierarchy layout"
              onClick={() => {
                setViewMode('hierarchy')
                showNotice('Hierarchy layout active')
              }}
            >
              <HierarchyIcon className="w-[17px] h-[17px]" />
            </ToolbarButton>
          </div>

          <div className="toolbar-capsule rounded-[9px] p-[2px] flex items-center">
            <ToolbarButton
              grouped
              title="Zoom in"
              onClick={() => setZoom((z) => Math.min(1.24, Number((z + 0.08).toFixed(2))))}
            >
              <PlusIcon className="w-[16px] h-[16px]" />
            </ToolbarButton>
            <div className="w-[1px] h-[18px] bg-[#3E777A]/30 mx-[1px]" />
            <ToolbarButton
              grouped
              title="Zoom out"
              onClick={() => setZoom((z) => Math.max(0.76, Number((z - 0.08).toFixed(2))))}
            >
              <MinusIcon className="w-[16px] h-[16px]" />
            </ToolbarButton>
          </div>

          {/* Filter Popover */}
          <div className="relative">
            <ToolbarButton
              badge={activeFilterCount > 0 ? activeFilterCount : undefined}
              active={filterPopoverOpen || activeFilterCount > 0}
              title="Filter questions by status or difficulty"
              onClick={() => {
                setFilterPopoverOpen((o) => !o)
                setSortPopoverOpen(false)
                setProfileMenuOpen(false)
              }}
            >
              <FilterFunnelIcon className="w-[16px] h-[16px]" />
            </ToolbarButton>

            {filterPopoverOpen && (
              <div className="absolute top-[46px] left-1/2 -translate-x-1/2 w-[230px] rounded-[12px] bg-[#0B171A] border border-[#5B9598]/42 p-3 shadow-2xl space-y-2.5 z-50">
                <div className="text-[10.5px] font-medium text-[#D7E6E7]">Progress Status</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'not_started', label: 'Not Started' },
                    { id: 'in_progress', label: 'In Progress' },
                    { id: 'completed', label: 'Completed' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFilterStatus(opt.id)}
                      className={[
                        'px-2 py-1 rounded-[6px] text-[10px] cursor-pointer border transition-colors',
                        filterStatus === opt.id
                          ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                          : 'bg-white/[0.03] border-white/[0.08] text-[#A4B8BB] hover:text-white',
                      ].join(' ')}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="text-[10.5px] font-medium text-[#D7E6E7] pt-1">Difficulty</div>
                <div className="grid grid-cols-4 gap-1">
                  {['all', 'Easy', 'Medium', 'Hard'].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFilterDifficulty(opt)}
                      className={[
                        'px-1.5 py-1 rounded-[6px] text-[9.5px] cursor-pointer border transition-colors',
                        filterDifficulty === opt
                          ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                          : 'bg-white/[0.03] border-white/[0.08] text-[#A4B8BB] hover:text-white',
                      ].join(' ')}
                    >
                      {opt === 'all' ? 'All' : opt}
                    </button>
                  ))}
                </div>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterStatus('all')
                      setFilterDifficulty('all')
                    }}
                    className="w-full py-1 rounded-[6px] text-[10px] text-[#9CC7C6] hover:bg-white/[0.06] cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sort Popover */}
          <div className="relative">
            <ToolbarButton
              badge={sortMode !== 'default' ? 1 : undefined}
              active={sortPopoverOpen || sortMode !== 'default'}
              title="Sort expanded questions"
              onClick={() => {
                setSortPopoverOpen((o) => !o)
                setFilterPopoverOpen(false)
                setProfileMenuOpen(false)
              }}
            >
              <SortDownIcon className="w-[16px] h-[16px]" />
            </ToolbarButton>

            {sortPopoverOpen && (
              <div className="absolute top-[46px] left-1/2 -translate-x-1/2 w-[186px] rounded-[12px] bg-[#0B171A] border border-[#5B9598]/42 p-1.5 shadow-2xl z-50 space-y-0.5">
                {[
                  { id: 'default', label: 'Roadmap order' },
                  { id: 'diff-asc', label: 'Difficulty: Easy → Hard' },
                  { id: 'diff-desc', label: 'Difficulty: Hard → Easy' },
                  { id: 'status', label: 'Progress status' },
                  { id: 'name-asc', label: 'Name: A → Z' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortMode(opt.id)
                      setSortPopoverOpen(false)
                      showNotice(`Sorted: ${opt.label}`)
                    }}
                    className={[
                      'w-full px-2.5 py-1.5 rounded-[7px] text-left text-[11px] cursor-pointer transition-colors',
                      sortMode === opt.id
                        ? 'bg-[#1D3539] text-[#F4ECE0]'
                        : 'text-[#B2C5C8] hover:bg-white/[0.06] hover:text-white',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Progress Report Brief */}
          <ToolbarButton
            title="Export DSA progress brief"
            onClick={() => {
              closeTopPopovers()
              setBriefModalOpen(true)
            }}
          >
            <DocumentSparkleIcon className="w-[16px] h-[16px]" />
          </ToolbarButton>
        </nav>

        {/* Upper-Right Utility Controls */}
        <div className="flex items-center gap-1.5 lg:gap-2 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              closeTopPopovers()
              setPlanModalOpen(true)
            }}
            className="hidden lg:flex new-sim-btn h-[32px] px-3.5 rounded-[8px] items-center gap-1.5 text-[11.5px] font-medium text-[#E9EFEF] transition-colors cursor-pointer"
          >
            <PlusIcon className="w-[13px] h-[13px] text-[#DCE6E6]" />
            <span>Study Plan</span>
          </button>

          <button
            type="button"
            aria-label="Switch theme mode"
            title="Switch Obsidian Teal / Midnight Slate"
            onClick={() => {
              const next = theme === 'teal' ? 'midnight' : 'teal'
              setTheme(next)
              showNotice(next === 'teal' ? 'Obsidian Teal theme' : 'Midnight Slate theme')
            }}
            className="w-[32px] h-[32px] rounded-[8px] bg-[#0B1214]/85 border border-white/[0.08] hover:border-[#D9C5A0]/45 flex items-center justify-center transition-colors cursor-pointer"
          >
            <MoonCircleIcon className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            aria-label="Search DSA topics and questions"
            onClick={() => {
              closeTopPopovers()
              setSearchOpen(true)
            }}
            className="w-[32px] h-[32px] rounded-[8px] bg-[#0B1214]/85 border border-white/[0.08] hover:border-[#78B2B4]/45 text-[#CBD6D8] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <SearchIcon className="w-[15px] h-[15px]" />
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label="User profile menu"
              onClick={() => {
                setProfileMenuOpen((o) => !o)
                setFilterPopoverOpen(false)
                setSortPopoverOpen(false)
              }}
              className="h-[32px] pl-[5px] pr-2 lg:pr-2.5 rounded-[9px] bg-[#0B1214]/85 border border-white/[0.08] hover:border-white/[0.22] flex items-center gap-1.5 transition-colors cursor-pointer text-[#B8C4C6] hover:text-white"
            >
              {activeAccount?.avatarUrl && !headerAvatarErr && !isGuest ? (
                <img
                  src={activeAccount.avatarUrl}
                  alt={displayShortName}
                  onError={() => setHeaderAvatarErr(true)}
                  className="w-[22px] h-[22px] rounded-full border border-white/[0.18] object-cover"
                />
              ) : (
                <span
                  className="w-[22px] h-[22px] rounded-full border flex items-center justify-center text-[9.5px] font-semibold"
                  style={{
                    background: avatarPalette.bg,
                    borderColor: avatarPalette.border,
                    color: avatarPalette.text,
                  }}
                >
                  {displayInitials}
                </span>
              )}
              <span className="text-[11px] font-medium text-[#DCE6E8] max-w-[72px] truncate hidden sm:inline">
                {displayShortName}
              </span>
              <ChevronDownIcon className="w-[11px] h-[11px]" />
            </button>

            {profileMenuOpen && (
              <div className="absolute top-[40px] right-0 w-[238px] rounded-[12px] bg-[#0B171A] border border-[#5B9598]/42 p-2 shadow-2xl z-50">
                <div className="px-2.5 py-2 border-b border-white/[0.08] mb-1.5">
                  <div className="text-[12px] font-medium text-[#EEF4F5] truncate">
                    {isGuest ? 'Guest Session' : activeAccount?.name}
                  </div>
                  <div className="text-[10px] text-[#86A0A4] truncate">
                    {isGuest ? 'Local guest' : activeAccount?.email || `@${activeAccount?.username}`} · {globalStats.completed}/{globalStats.total} ({globalStats.pct}%)
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1 px-1.5 pb-2 mb-1.5 border-b border-white/[0.08] text-center">
                  <div className="rounded-[6px] bg-white/[0.03] py-1">
                    <div className="text-[11px] font-medium text-[#E9F1F2] tabular-nums">
                      {formatCompactCount(siteStats.views)}
                    </div>
                    <div className="text-[8.5px] text-[#7D9397] uppercase tracking-[0.04em]">Views</div>
                  </div>
                  <div className="rounded-[6px] bg-white/[0.03] py-1">
                    <div className="text-[11px] font-medium text-[#E9F1F2] tabular-nums">
                      {formatCompactCount(siteStats.visitors)}
                    </div>
                    <div className="text-[8.5px] text-[#7D9397] uppercase tracking-[0.04em]">Users</div>
                  </div>
                  <div className="rounded-[6px] bg-white/[0.03] py-1">
                    <div className="text-[11px] font-medium text-[#7ADAB0] tabular-nums">
                      {formatCompactCount(siteStats.engaged)}
                    </div>
                    <div className="text-[8.5px] text-[#7D9397] uppercase tracking-[0.04em]">Engaged</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false)
                    setAccountModalOpen(true)
                  }}
                  className="w-full px-2.5 py-1.5 rounded-[7px] text-left text-[11px] text-[#F1EAD9] bg-white/[0.03] hover:bg-white/[0.08] mb-0.5 cursor-pointer"
                >
                  {isGuest ? 'User Account / Sign In' : 'User Account & Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false)
                    onOpenAuthPage(isGuest ? 'signup' : 'signin')
                  }}
                  className="w-full px-2.5 py-1.5 rounded-[7px] text-left text-[11px] text-[#C8D9DB] hover:bg-white/[0.06] cursor-pointer"
                >
                  {isGuest ? 'Sign In with GitHub / Email' : 'Switch Account'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false)
                    setBriefModalOpen(true)
                  }}
                  className="w-full px-2.5 py-1.5 rounded-[7px] text-left text-[11px] text-[#C8D9DB] hover:bg-white/[0.06] cursor-pointer"
                >
                  Progress Brief
                </button>
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className="w-full px-2.5 py-1.5 rounded-[7px] text-left text-[11px] text-[#C8D9DB] hover:bg-white/[0.06] cursor-pointer"
                >
                  Export Progress JSON
                </button>
                <div className="my-1 border-t border-white/[0.08]" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false)
                    onSignOut()
                  }}
                  className="w-full px-2.5 py-1.5 rounded-[7px] text-left text-[11px] text-[#E6D4B0] hover:bg-white/[0.06] cursor-pointer"
                >
                  {isGuest ? 'Exit Guest to Login' : 'Sign Out'}
                </button>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="w-full px-2.5 py-1.5 rounded-[7px] text-left text-[11px] text-[#E89B95] hover:bg-white/[0.06] cursor-pointer"
                >
                  Reset All Progress
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Quick Toolbar Strip (< lg when expanded) */}
      {!isDesktop && roadmapExpanded && (
        <div className="fixed top-[56px] left-3 right-3 z-30 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            type="button"
            onClick={() => {
              closeTopPopovers()
              setPlanModalOpen(true)
            }}
            className="new-sim-btn shrink-0 h-[30px] px-2.5 rounded-[8px] flex items-center gap-1 text-[10.5px] font-medium text-[#E9EFEF] cursor-pointer"
          >
            <PlusIcon className="w-[12px] h-[12px]" />
            <span>Study Plan</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFilterPopoverOpen((o) => !o)
              setSortPopoverOpen(false)
              setProfileMenuOpen(false)
            }}
            className={[
              'shrink-0 h-[30px] px-2.5 rounded-[8px] flex items-center gap-1 text-[10.5px] border cursor-pointer',
              filterPopoverOpen || activeFilterCount > 0
                ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                : 'bg-[#08191C]/90 border-[#387A7E]/38 text-[#CFE0E2]',
            ].join(' ')}
          >
            <FilterFunnelIcon className="w-[12px] h-[12px]" />
            <span>Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSortPopoverOpen((o) => !o)
              setFilterPopoverOpen(false)
              setProfileMenuOpen(false)
            }}
            className={[
              'shrink-0 h-[30px] px-2.5 rounded-[8px] flex items-center gap-1 text-[10.5px] border cursor-pointer',
              sortPopoverOpen || sortMode !== 'default'
                ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                : 'bg-[#08191C]/90 border-[#387A7E]/38 text-[#CFE0E2]',
            ].join(' ')}
          >
            <SortDownIcon className="w-[12px] h-[12px]" />
            <span>Sort</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closeTopPopovers()
              setBriefModalOpen(true)
            }}
            className="shrink-0 h-[30px] px-2.5 rounded-[8px] flex items-center gap-1 text-[10.5px] border bg-[#08191C]/90 border-[#387A7E]/38 text-[#CFE0E2] cursor-pointer"
          >
            <DocumentSparkleIcon className="w-[12px] h-[12px]" />
            <span>Brief</span>
          </button>
        </div>
      )}

      {/* Mobile Filter & Sort Popovers */}
      {!isDesktop && filterPopoverOpen && (
        <div className="fixed top-[98px] left-3 right-3 z-50 rounded-[12px] bg-[#0B171A] border border-[#5B9598]/45 p-3 shadow-2xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#D7E6E7]">Progress Status</span>
            <button
              type="button"
              onClick={() => setFilterPopoverOpen(false)}
              className="text-[10px] text-[#8FA8AC] px-1.5 py-0.5 cursor-pointer"
            >
              Done
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'not_started', label: 'Not Started' },
              { id: 'in_progress', label: 'In Progress' },
              { id: 'completed', label: 'Completed' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterStatus(opt.id)}
                className={[
                  'px-2.5 py-1.5 rounded-[7px] text-[11px] cursor-pointer border transition-colors',
                  filterStatus === opt.id
                    ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                    : 'bg-white/[0.03] border-white/[0.08] text-[#A4B8BB]',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="text-[11px] font-medium text-[#D7E6E7] pt-0.5">Difficulty</div>
          <div className="grid grid-cols-4 gap-1.5">
            {['all', 'Easy', 'Medium', 'Hard'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilterDifficulty(opt)}
                className={[
                  'px-2 py-1.5 rounded-[7px] text-[10.5px] cursor-pointer border transition-colors',
                  filterDifficulty === opt
                    ? 'bg-[#1D3539] border-[#DFD5B7]/50 text-[#F4ECE0]'
                    : 'bg-white/[0.03] border-white/[0.08] text-[#A4B8BB]',
                ].join(' ')}
              >
                {opt === 'all' ? 'All' : opt}
              </button>
            ))}
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setFilterStatus('all')
                setFilterDifficulty('all')
              }}
              className="w-full py-1.5 rounded-[7px] text-[11px] text-[#9CC7C6] bg-white/[0.04] cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {!isDesktop && sortPopoverOpen && (
        <div className="fixed top-[98px] left-3 right-3 z-50 rounded-[12px] bg-[#0B171A] border border-[#5B9598]/45 p-1.5 shadow-2xl space-y-0.5">
          {[
            { id: 'default', label: 'Roadmap order' },
            { id: 'diff-asc', label: 'Difficulty: Easy → Hard' },
            { id: 'diff-desc', label: 'Difficulty: Hard → Easy' },
            { id: 'status', label: 'Progress status' },
            { id: 'name-asc', label: 'Name: A → Z' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setSortMode(opt.id)
                setSortPopoverOpen(false)
                showNotice(`Sorted: ${opt.label}`)
              }}
              className={[
                'w-full px-3 py-2 rounded-[7px] text-left text-[11.5px] cursor-pointer transition-colors',
                sortMode === opt.id
                  ? 'bg-[#1D3539] text-[#F4ECE0]'
                  : 'text-[#B2C5C8] hover:bg-white/[0.06]',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Policy/DSA Graph: spans full width when collapsed so JARVIS sits dead-center on screen! */}
      <main
        className={[
          'absolute top-0 bottom-0 left-0 z-10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isDesktop
            ? roadmapExpanded
              ? 'right-[33.2%]'
              : 'right-0'
            : roadmapExpanded && mobileTab === 'details'
              ? 'right-0 opacity-0 pointer-events-none invisible'
              : 'right-0 opacity-100 visible',
        ].join(' ')}
        onMouseDown={closeTopPopovers}
      >
        <PolicyGraph
          expanded={roadmapExpanded}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={handleSelectCategory}
          selectedQuestionId={selectedQuestionId}
          onSelectQuestion={handleSelectQuestion}
          onSelectRootNode={handleSelectRootNode}
          progressMap={progressMap}
          onCycleQuestionStatus={handleCycleQuestionStatus}
          voiceState={voiceState}
          wakeArmed={wakeArmed}
          speechBlocked={speechBlocked}
          voiceSupported={voiceSupported}
          voiceMuted={voiceMuted}
          onToggleVoice={handleToggleVoice}
          onToggleMute={() => {
            setVoiceMuted((m) => {
              const next = !m
              if (next) stopSpeaking()
              showNotice(next ? 'JARVIS voice muted' : 'JARVIS voice enabled')
              return next
            })
          }}
          zoom={isDesktop ? zoom : 1}
          viewMode={viewMode}
          sortMode={sortMode}
          filterStatus={filterStatus}
          filterDifficulty={filterDifficulty}
          siteStats={siteStats}
          onOpenDetailsTab={() => setMobileTab('details')}
        />

        {isDesktop && zoom !== 1 && (
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="absolute bottom-8 left-6 z-30 px-2.5 py-1 rounded-full bg-[#0C1D20]/90 border border-[#5D999B]/40 text-[10.5px] text-[#DCE9EA] cursor-pointer hover:border-[#DFD5B7]/60"
          >
            {Math.round(zoom * 100)}% • Reset
          </button>
        )}
      </main>

      {/* Right Floating Column (Desktop) / Full-Width Sheet (Mobile Details Tab) */}
      <aside
        aria-hidden={!roadmapExpanded || (!isDesktop && mobileTab !== 'details')}
        className={[
          'z-30 flex flex-col gap-[10px] lg:gap-[12px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isDesktop
            ? `absolute top-[56px] bottom-[20px] right-[22px] w-[33.5%] xl:w-[31.8%] min-w-[330px] xl:min-w-[390px] max-w-[520px] ${
                roadmapExpanded
                  ? 'opacity-100 translate-x-0 pointer-events-auto'
                  : 'opacity-0 translate-x-10 pointer-events-none'
              }`
            : `fixed top-[100px] left-3 right-3 bottom-[68px] ${
                roadmapExpanded && mobileTab === 'details'
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-6 pointer-events-none invisible'
              }`,
        ].join(' ')}
      >
        <div className="flex-1 min-h-0">
          <DetailPanel
            mode={panelMode}
            category={selectedCategory}
            catStats={catStats}
            globalStats={globalStats}
            progressMap={progressMap}
            historyMap={historyMap}
            question={selectedQuestion}
            questionStatus={selectedQuestion ? getStatus(progressMap, selectedQuestion.id) : 'not_started'}
            onSetQuestionStatus={handleSetQuestionStatus}
            onSelectCategory={handleSelectCategory}
            onSelectQuestion={handleSelectQuestion}
            onBackToCategory={() => {
              setSelectedQuestionId(null)
              setPanelMode('category')
            }}
            onOpenPlayground={() => setPlaygroundOpen(true)}
            onOpenTopicModal={(filter) => {
              setTopicModalFilter(filter)
              setTopicModalOpen(true)
            }}
            onOpenBriefModal={() => setBriefModalOpen(true)}
          />
        </div>

        <div className="relative">
          {chatOpen && (
            <div className="absolute bottom-full left-0 right-0 z-40">
              <AIChatDrawer
                messages={chatMessages}
                activeAgent={activeAgent}
                onClose={() => setChatOpen(false)}
                onClear={() => setChatMessages([])}
                onQuickPrompt={handlePromptSubmit}
              />
            </div>
          )}

          <AIInput
            value={prompt}
            onChange={setPrompt}
            onSubmit={handlePromptSubmit}
            onFocusInput={() => setChatOpen(true)}
            agents={AI_AGENTS}
            activeAgent={activeAgent}
            onSelectAgent={(agent) => {
              setActiveAgent(agent)
              setChatOpen(true)
              showNotice(`Switched to ${agent.name}`)
            }}
            sources={sources}
            onToggleSource={(id) => {
              setSources((prev) =>
                prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
              )
            }}
            onToggleAnalysis={() => setBriefModalOpen(true)}
            voiceState={voiceState}
            onToggleVoice={handleToggleVoice}
          />
        </div>
      </aside>

      {/* Modals & Drawers */}
      <NavigationDrawer
        open={navOpen}
        progressMap={progressMap}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={handleSelectCategory}
        onClose={() => setNavOpen(false)}
      />

      <CommandSearchModal
        open={searchOpen}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        results={searchResults}
        onClose={() => setSearchOpen(false)}
        onSelect={(item) => {
          if (item.type === 'category') {
            handleSelectCategory(item.id)
          } else {
            handleSelectQuestion(item.question)
          }
          showNotice(`Opened ${item.title}`)
        }}
      />

      {topicModalOpen && (
        <TopicDetailsModal
          category={selectedCategory}
          initialFilter={topicModalFilter}
          progressMap={progressMap}
          onSetStatus={handleSetQuestionStatus}
          onSelectQuestion={handleSelectQuestion}
          onClose={() => setTopicModalOpen(false)}
        />
      )}

      {planModalOpen && (
        <StudyPlanModal
          globalStats={globalStats}
          savedPlan={studyPlan}
          onSavePlan={(plan) => setStudyPlan(plan)}
          onClose={() => setPlanModalOpen(false)}
          onSaved={showNotice}
        />
      )}

      {briefModalOpen && (
        <StudyBriefModal
          progressMap={progressMap}
          globalStats={globalStats}
          onClose={() => setBriefModalOpen(false)}
          onCopied={showNotice}
        />
      )}

      {/* Mobile Bottom View Switcher (< lg when expanded) */}
      {!isDesktop && roadmapExpanded && (
        <nav
          aria-label="Mobile view switcher"
          className="fixed bottom-2.5 left-3 right-3 z-40 safe-bottom"
        >
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[14px] bg-[#081316]/95 border border-[#5B9598]/38 shadow-[0_14px_36px_rgba(0,0,0,0.8)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => setMobileTab('roadmap')}
              className={[
                'h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                mobileTab === 'roadmap'
                  ? 'bg-[#1D3539] text-[#F4ECE0] border border-[#DFD5B7]/45'
                  : 'text-[#8FA5A9] border border-transparent',
              ].join(' ')}
            >
              <GraphNodesIcon className="w-[14px] h-[14px]" />
              <span>Roadmap</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('details')}
              className={[
                'h-[38px] rounded-[10px] text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                mobileTab === 'details'
                  ? 'bg-[#1D3539] text-[#F4ECE0] border border-[#DFD5B7]/45'
                  : 'text-[#8FA5A9] border border-transparent',
              ].join(' ')}
            >
              <DocumentSparkleIcon className="w-[14px] h-[14px]" />
              <span>Details & AI</span>
              {selectedQuestion && mobileTab !== 'details' && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#DFD5B7]" />
              )}
            </button>
          </div>
        </nav>
      )}

      {/* Live Voice Transcript & Spoken Reply HUD */}
      {voiceHud && (
        <div
          className={[
            'fixed z-50 px-4 py-2.5 rounded-[14px] bg-[#091520]/94 border shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-md transition-all',
            isDesktop
              ? `bottom-7 max-w-[440px] ${roadmapExpanded ? 'left-1/3 -translate-x-1/2' : 'left-1/2 -translate-x-1/2'}`
              : `${roadmapExpanded ? 'bottom-[74px]' : 'bottom-14'} left-3 right-3`,
            voiceState === 'listening'
              ? 'border-[#54D0FF]/65'
              : voiceState === 'speaking'
                ? 'border-[#5AD6A6]/65'
                : 'border-[#5D999B]/40',
          ].join(' ')}
        >
          <div className="flex items-center gap-2 text-[11px] text-[#BFE9FA]">
            <span
              className={[
                'w-2 h-2 rounded-full shrink-0',
                voiceState === 'listening'
                  ? 'bg-[#54D0FF] animate-pulse'
                  : voiceState === 'speaking'
                    ? 'bg-[#5AD6A6] animate-pulse'
                    : 'bg-[#7BAAB5]',
              ].join(' ')}
            />
            <span className="truncate font-medium">“{voiceHud.heard}”</span>
          </div>
          {voiceHud.reply && (
            <p className="mt-1 text-[10.5px] leading-snug text-[#D8E7EA]">
              <span className="text-[#69D0CC] font-medium mr-1">JARVIS:</span>
              {voiceHud.reply}
            </p>
          )}
        </div>
      )}

      {/* Subtle Developer Credit + Live Visitor & Engagement Counter */}
      {(isDesktop || !roadmapExpanded) && (
        <div className="fixed bottom-[10px] left-3 right-3 lg:left-5 lg:right-auto z-20 flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-0.5 text-[9px] tracking-[0.03em] text-[#66797D]/75 select-none safe-bottom lg:pb-0">
          <div className="flex items-center gap-1.5">
            <span>Developed by</span>
            <span className="text-[#8EA2A6]/85 font-medium">Pankaj Singh</span>
            <span className="opacity-45">·</span>
            <a
              href="https://instagram.com/pankaj.bagdwal_"
              target="_blank"
              rel="noreferrer"
              className="text-[#8EA2A6]/85 hover:text-[#DFD4B8] transition-colors"
            >
              @{/* */}pankaj.bagdwal_
            </a>
          </div>
          <span className="hidden sm:inline opacity-30">|</span>
          <div
            className="inline-flex items-center gap-1.5 text-[#7F9498]/85 tabular-nums"
            title="Live site analytics (views, unique visitors, and engaged users)"
          >
            <span className="w-[4.5px] h-[4.5px] rounded-full bg-[#52B888]/85" />
            <span>{formatCompactCount(siteStats.views)} views</span>
            <span className="opacity-45">·</span>
            <span>{formatCompactCount(siteStats.visitors)} users</span>
            <span className="opacity-45">·</span>
            <span>{formatCompactCount(siteStats.engaged)} engaged</span>
          </div>
        </div>
      )}

      {playgroundOpen && selectedQuestion && (
        <CodePlaygroundModal
          question={selectedQuestion}
          category={selectedCategory}
          questionStatus={getStatus(progressMap, selectedQuestion.id)}
          storageKeys={storageKeys}
          onSetQuestionStatus={handleSetQuestionStatus}
          onClose={() => setPlaygroundOpen(false)}
          onNotice={showNotice}
        />
      )}

      {accountModalOpen && (
        <AccountModal
          activeAccount={activeAccount}
          isGuest={isGuest}
          syncStatus={syncStatus}
          globalStats={globalStats}
          siteStats={siteStats}
          onClose={() => setAccountModalOpen(false)}
          onProfileUpdated={onProfileUpdated}
          onOpenAuthPage={(tab) => onOpenAuthPage(tab)}
          onExportJSON={handleExportJSON}
          onSignOut={onSignOut}
          onDeleteCloudData={onDeleteCloudData}
          onNotice={showNotice}
        />
      )}

      {toast && (
        <div
          className={[
            'fixed z-50 px-3.5 py-2 rounded-[9px] bg-[#0C1D20]/94 border border-[#5D999B]/45 text-[11.5px] text-[#DDE9EA] shadow-xl pointer-events-none',
            isDesktop
              ? 'bottom-9 left-5'
              : `${roadmapExpanded ? 'bottom-[74px]' : 'bottom-14'} left-1/2 -translate-x-1/2 whitespace-nowrap max-w-[calc(100vw-24px)] truncate`,
          ].join(' ')}
        >
          {toast}
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [cloudSession, setCloudSession] = useState(null)
  const [cloudProfile, setCloudProfile] = useState(null)
  const [cloudData, setCloudData] = useState(null)
  const [guestMode, setGuestMode] = useState(() => loadSession()?.mode === 'guest')
  const [authTab, setAuthTab] = useState('signin')
  const [siteStats, setSiteStats] = useState(() => getInitialSiteStats())

  useEffect(() => {
    let active = true
    recordVisitAndFetchStats().then((stats) => {
      if (active && stats) setSiteStats(stats)
    })
    return () => {
      active = false
    }
  }, [])

  const engagedMarkedForRef = useRef(null)
  const cloudUserIdRef = useRef(null)

  useEffect(() => {
    cloudUserIdRef.current = cloudSession?.user?.id || null
    if (cloudProfile?.engagedAt && cloudSession?.user?.id) {
      engagedMarkedForRef.current = cloudSession.user.id
    }
  }, [cloudSession, cloudProfile])

  const trackEngagement = useCallback(() => {
    const uid = cloudUserIdRef.current
    if (!uid || engagedMarkedForRef.current === uid) return
    engagedMarkedForRef.current = uid
    recordAccountEngagement(uid).then((updated) => {
      if (updated) setSiteStats(updated)
      else engagedMarkedForRef.current = null
    })
  }, [])

  const hydratingUserRef = useRef(null)

  const hydrateCloudSession = useCallback(
    async (session) => {
      if (!session?.user) {
        hydratingUserRef.current = null
        setCloudSession(null)
        setCloudProfile(null)
        setCloudData(null)
        setAuthLoading(false)
        return
      }

      const userId = session.user.id
      if (hydratingUserRef.current === userId) return
      hydratingUserRef.current = userId
      const { profile, progress } = await fetchCloudUserBundle(userId)

      // Seed cloud account on first login from any existing local guest progress
      let resolvedProgress = progress
      if (!resolvedProgress) {
        const guestKeys = getScopedStorageKeys('guest')
        const guestProgress = loadJsonStorage(guestKeys.progress, {})
        const guestHistory = loadJsonStorage(guestKeys.history, {})
        const guestPrefs = loadJsonStorage(guestKeys.prefs, {})
        const guestChat = loadJsonStorage(guestKeys.chat, [])
        const hasGuestData =
          (guestProgress && Object.keys(guestProgress).length > 0) ||
          (Array.isArray(guestChat) && guestChat.length > 0)

        resolvedProgress = {
          progress_map: hasGuestData && guestProgress ? guestProgress : {},
          history_map: hasGuestData && guestHistory ? guestHistory : {},
          prefs: hasGuestData && guestPrefs ? guestPrefs : {},
          chat_messages: hasGuestData && Array.isArray(guestChat) ? guestChat : [],
        }

        await upsertCloudProgress(userId, {
          progressMap: resolvedProgress.progress_map,
          historyMap: resolvedProgress.history_map,
          prefs: resolvedProgress.prefs,
          chatMessages: resolvedProgress.chat_messages,
        })
      }

      // Ensure a profile row exists in public.user_profiles
      let resolvedProfile = buildProfileFromUser(session.user, profile)
      if (!profile) {
        const { data: created } = await upsertCloudProfile(userId, {
          display_name: resolvedProfile.name,
          goal: resolvedProfile.goal,
          avatar_color: resolvedProfile.avatarColor,
        })
        if (created) resolvedProfile = buildProfileFromUser(session.user, created)
      }

      setCloudSession(session)
      setCloudProfile(resolvedProfile)
      setCloudData(resolvedProgress)
      setGuestMode(false)
      saveSession(null)
      setAuthLoading(false)
      cloudUserIdRef.current = userId
      if (resolvedProfile.engagedAt) {
        engagedMarkedForRef.current = userId
      }
      refreshAccountMetrics().then((updated) => {
        if (updated) setSiteStats(updated)
      })

      // Clean PKCE ?code= query parameter from URL after OAuth redirect
      if (window.location.search.includes('code=')) {
        const cleanUrl = `${window.location.origin}${window.location.pathname}${window.location.hash}`
        window.history.replaceState({}, document.title, cleanUrl)
      }
    },
    [trackEngagement]
  )

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false)
      return
    }
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      if (data?.session) {
        hydrateCloudSession(data.session)
      } else {
        setAuthLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return
      if (event === 'SIGNED_IN' && nextSession) {
        hydrateCloudSession(nextSession)
      } else if (event === 'SIGNED_OUT') {
        hydratingUserRef.current = null
        setCloudSession(null)
        setCloudProfile(null)
        setCloudData(null)
        setAuthLoading(false)
      } else if (event === 'TOKEN_REFRESHED' && nextSession) {
        setCloudSession(nextSession)
      }
    })

    return () => {
      active = false
      listener?.subscription?.unsubscribe()
    }
  }, [hydrateCloudSession])

  const handleContinueGuest = () => {
    saveSession({ mode: 'guest', accountId: null, enteredAt: new Date().toISOString() })
    setGuestMode(true)
  }

  const handleSignOut = async () => {
    hydratingUserRef.current = null
    engagedMarkedForRef.current = null
    cloudUserIdRef.current = null
    clearSession()
    setGuestMode(false)
    if (cloudSession) {
      await signOutSupabase()
    }
    setCloudSession(null)
    setCloudProfile(null)
    setCloudData(null)
    setAuthTab('signin')
  }

  const handleOpenAuthPage = async (tab = 'signin') => {
    hydratingUserRef.current = null
    engagedMarkedForRef.current = null
    cloudUserIdRef.current = null
    clearSession()
    setGuestMode(false)
    if (cloudSession) {
      await signOutSupabase()
    }
    setCloudSession(null)
    setCloudProfile(null)
    setCloudData(null)
    setAuthTab(tab)
  }

  const handleDeleteCloudData = async () => {
    if (!cloudProfile?.id) return
    const confirmed = window.confirm(
      `Delete all your synced DSA progress and profile data from Supabase for ${cloudProfile.email || cloudProfile.name}? You will be signed out.`
    )
    if (!confirmed) return
    await deleteCloudUserData(cloudProfile.id)
    const scoped = getScopedStorageKeys(cloudProfile.id)
    removeJsonStorage(scoped.progress)
    removeJsonStorage(scoped.history)
    removeJsonStorage(scoped.prefs)
    removeJsonStorage(scoped.chat)
    await handleSignOut()
  }

  if (authLoading) {
    return (
      <div className="dashboard-canvas flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#9EB8BC]">
          <div className="w-7 h-7 rounded-full border-2 border-[#4BC2BD]/30 border-t-[#7FE3DC] animate-spin" />
          <span className="text-[11px] tracking-[0.14em] uppercase">Syncing session…</span>
        </div>
      </div>
    )
  }

  if (!cloudSession && !guestMode) {
    return (
      <LoginPage
        siteStats={siteStats}
        initialTab={authTab}
        onAuthSuccess={(session) => hydrateCloudSession(session)}
        onContinueGuest={handleContinueGuest}
      />
    )
  }

  const isGuest = !cloudSession && guestMode
  const workspaceKey = isGuest ? 'guest' : cloudSession.user.id
  return (
    <DashboardWorkspace
      key={workspaceKey}
      accountId={workspaceKey}
      activeAccount={isGuest ? null : cloudProfile}
      isGuest={isGuest}
      initialCloudData={isGuest ? null : cloudData}
      siteStats={siteStats}
      trackEngagement={trackEngagement}
      onProfileUpdated={(updated) => setCloudProfile(updated)}
      onOpenAuthPage={handleOpenAuthPage}
      onSignOut={handleSignOut}
      onDeleteCloudData={handleDeleteCloudData}
    />
  )
}
