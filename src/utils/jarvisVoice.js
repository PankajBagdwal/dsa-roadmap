import { DSA_CATEGORIES, generateAIResponse, getCategoryStats, getGlobalStats } from '../data/dsaData'

export function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function isVoiceSupported() {
  return Boolean(getSpeechRecognitionCtor())
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

let speakWatchdogTimer = null

export function stopSpeaking() {
  window.clearTimeout(speakWatchdogTimer)
  if (!isSpeechSynthesisSupported()) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    // ignore
  }
}

export function speakJarvis(text, { muted = false, onStart, onEnd } = {}) {
  window.clearTimeout(speakWatchdogTimer)
  if (muted || !isSpeechSynthesisSupported() || !text) {
    onEnd?.()
    return
  }

  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    window.clearTimeout(speakWatchdogTimer)
    onEnd?.()
  }

  try {
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    const voices = window.speechSynthesis.getVoices?.() || []
    const preferred =
      voices.find((v) => /google uk english male/i.test(v.name)) ||
      voices.find((v) => /daniel|george|oliver|arthur|rishi/i.test(v.name) && /^en/i.test(v.lang)) ||
      voices.find((v) => /^en-GB/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang))
    if (preferred) utter.voice = preferred
    utter.rate = 1.04
    utter.pitch = 0.94
    utter.volume = 1
    utter.onstart = () => onStart?.()
    utter.onend = finish
    utter.onerror = finish

    // Safety watchdog: Chrome sometimes drops onend/onerror after cancel(),
    // which would otherwise permanently leave speakingRef=true and deafen JARVIS!
    const maxMs = Math.max(2400, Math.min(9500, text.length * 85))
    speakWatchdogTimer = window.setTimeout(finish, maxMs)

    window.speechSynthesis.speak(utter)
  } catch {
    finish()
  }
}

// Soft crystalline sci-fi wake chime (Web Audio API)
export function playWakeChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    if (ctx.state === 'suspended') {
      ctx.resume?.().catch(() => {})
    }
    const now = ctx.currentTime
    const tones = [
      { freq: 587.33, start: 0, dur: 0.11, gain: 0.055 }, // D5
      { freq: 880, start: 0.07, dur: 0.18, gain: 0.065 }, // A5
    ]
    for (const t of tones) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(t.freq, now + t.start)
      g.gain.setValueAtTime(0.0001, now + t.start)
      g.gain.exponentialRampToValueAtTime(t.gain, now + t.start + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, now + t.start + t.dur)
      osc.connect(g)
      g.connect(ctx.destination)
      osc.start(now + t.start)
      osc.stop(now + t.start + t.dur + 0.02)
    }
    window.setTimeout(() => {
      try {
        ctx.close()
      } catch {
        // ignore
      }
    }, 450)
  } catch {
    // ignore audio policy failures
  }
}

// Broad wake-word matcher covering common Chrome speech-to-text spellings of "Jarvis"
const WAKE_WORD_REGEX =
  /\b(?:hey|hi|ok|okay|hello|yo)?\s*(?:jarvis|jarves|jarvice|jarvys|jervis|jar\s+vis|harvis|darvis|chavis|service)\b[,:\s]*/gi

export function extractWakeCommand(transcript) {
  if (!transcript) return { matched: false, command: '' }
  let lastMatch = null
  let m
  WAKE_WORD_REGEX.lastIndex = 0
  while ((m = WAKE_WORD_REGEX.exec(transcript)) !== null) {
    // Avoid false-waking on plain "service" unless preceded by "hey/hi/ok"
    if (m[0].toLowerCase().trim() === 'service') continue
    lastMatch = m
  }
  if (!lastMatch) return { matched: false, command: '' }
  const afterIdx = lastMatch.index + lastMatch[0].length
  const command = transcript.slice(afterIdx).trim()
  return { matched: true, command }
}

// Natural aliases for all 18 DSA categories (including common voice transcription variants)
const CATEGORY_ALIASES = [
  ['basics', ['learn the basics', 'learn basics', 'basics', 'basic']],
  ['sorting', ['sorting techniques', 'sorting algorithm', 'sorting', 'sort techniques', 'sortings']],
  ['arrays', ['arrays', 'array', 'areas', 'erase']],
  ['binary-search', ['binary search']],
  ['strings', ['strings', 'string']],
  ['linked-lists', ['linked lists', 'linked list', 'link list', 'link lists']],
  ['recursion', ['recursion and backtracking', 'recursion', 'backtracking', 'backtrack']],
  ['bit-manipulation', ['bit manipulation', 'bits', 'bitwise', 'bit']],
  ['stack-queues', ['stack and queues', 'stacks and queues', 'stack', 'stacks', 'queues', 'queue', 'cue', 'cues']],
  ['sliding-window', ['sliding window and two pointers', 'sliding window', 'two pointers', 'two pointer']],
  ['heaps', ['heaps', 'heap', 'priority queue', 'priority queues']],
  ['greedy', ['greedy algorithms', 'greedy algorithm', 'greedy']],
  ['binary-trees', ['binary trees', 'binary tree', 'trees', 'tree']],
  ['bst', ['binary search trees', 'binary search tree', 'bst']],
  ['graphs', ['graphs', 'graph', 'craft', 'drafts']],
  ['dp', ['dynamic programming', 'dynamic program', 'dp']],
  ['tries', ['tries', 'trie', 'prefix tree', 'prefix trees', 'try', 'tries']],
  ['maths', ['advanced mathematics', 'advanced maths', 'advanced math', 'mathematics', 'maths', 'math']],
]

function normalize(str) {
  return str
    .toLowerCase()
    .replace(/^(hey|ok|okay|hi|hello|yo)?\s*(jarvis|jarves|jarvice|jarvys|jervis|jar\s+vis|harvis|darvis|chavis)[,\s]*/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function stripActionPrefix(clean) {
  return clean
    .replace(
      /^(please|can you|could you|just|open|show|show me|go to|expand|view|select|click|load|display|take me to|navigate to|tell me about|explain|solve|practice|search|find|the|a|an)\s+/i,
      ''
    )
    .replace(
      /^(please|open|show|go to|expand|view|select|click|load|display|the|a|an)\s+/i,
      ''
    )
    .trim()
}

function findMatchingQuestion(clean) {
  let best = null
  for (const cat of DSA_CATEGORIES) {
    for (const q of cat.questions) {
      const qNorm = q.name.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()
      if (qNorm.length < 3) continue
      if (clean.includes(qNorm)) {
        if (!best || qNorm.length > best.len) {
          best = { question: q, len: qNorm.length }
        }
      }
    }
  }
  if (best) return best.question

  // Partial / shorthand aliases for popular questions
  const shortcuts = [
    ['kadane', 'maximum subarray sum'],
    ['n queen', 'n-queens'],
    ['nqueen', 'n-queens'],
    ['dijkstra', "dijkstra's algorithm"],
    ['bellman', 'bellman-ford algorithm'],
    ['floyd', 'floyd-warshall algorithm'],
    ['kruskal', "kruskal's algorithm"],
    ['prim', "prim's algorithm"],
    ['kmp', 'kmp algorithm'],
    ['rabin karp', 'rabin-karp algorithm'],
    ['sieve', 'sieve of eratosthenes'],
    ['koko', 'koko eating bananas'],
    ['sudoku', 'sudoku solver'],
    ['two sum', 'two sum'],
    ['2 sum', 'two sum'],
    ['rainwater', 'trapping rainwater'],
    ['rain water', 'trapping rainwater'],
    ['rotten orange', 'rotten oranges'],
    ['burst balloon', 'burst balloons'],
    ['house robber', 'house robber'],
    ['stock buy', 'stock buy and sell'],
    ['move zero', 'move zeroes'],
    ['spiral matrix', 'spiral matrix'],
    ['rotate matrix', 'rotate matrix'],
    ['majority element', 'majority element'],
    ['sort colors', 'sort colors'],
    ['next permutation', 'next permutation'],
    ['climbing stair', 'climbing stairs'],
    ['frog jump', 'frog jump'],
    ['knapsack', '0/1 knapsack'],
    ['edit distance', 'edit distance'],
    ['word search', 'word search'],
    ['rat in a maze', 'rat in a maze'],
    ['topological', 'topological sorting'],
    ['course schedule', 'course schedule'],
    ['bipartite', 'bipartite graph'],
    ['islands', 'number of islands'],
    ['provinces', 'number of provinces'],
    ['flood fill', 'flood fill'],
    ['palindrome', 'palindrome'],
    ['valid parenthes', 'valid parentheses'],
    ['min stack', 'min stack'],
    ['histogram', 'largest rectangle in histogram'],
    ['asteroid', 'asteroid collision'],
    ['diameter', 'diameter of binary tree'],
    ['level order', 'level order traversal'],
    ['inorder', 'inorder traversal'],
    ['preorder', 'preorder traversal'],
    ['postorder', 'postorder traversal'],
    ['recover bst', 'recover bst'],
    ['validate bst', 'validate bst'],
    ['fibonacci', 'fibonacci'],
    ['coin change', 'coin change'],
    ['target sum', 'target sum'],
    ['rod cutting', 'rod cutting'],
    ['quick sort', 'quick sort'],
    ['merge sort', 'merge sort'],
    ['bubble sort', 'bubble sort'],
    ['selection sort', 'selection sort'],
    ['insertion sort', 'insertion sort'],
  ]
  for (const [key, target] of shortcuts) {
    if (clean.includes(key)) {
      for (const cat of DSA_CATEGORIES) {
        const hit = cat.questions.find((q) => q.name.toLowerCase().includes(target))
        if (hit) return hit
      }
    }
  }
  return null
}

function findMatchingCategory(clean) {
  const stripped = stripActionPrefix(clean)
  const pairs = []
  for (const [id, aliases] of CATEGORY_ALIASES) {
    for (const alias of aliases) {
      pairs.push({ id, alias })
    }
  }
  pairs.sort((a, b) => b.alias.length - a.alias.length)

  // Check exact match on stripped target first
  for (const { id, alias } of pairs) {
    if (stripped === alias) {
      return DSA_CATEGORIES.find((c) => c.id === id) || null
    }
  }

  // Then word-boundary match anywhere inside phrase
  for (const { id, alias } of pairs) {
    if (alias === 'bit' || alias === 'try' || alias === 'areas' || alias === 'erase' || alias === 'craft' || alias === 'drafts') {
      if (stripped !== alias) continue
    }
    const regex = new RegExp(`\\b${alias.replace(/\s+/g, '\\s+')}\\b`, 'i')
    if (regex.test(clean)) {
      return DSA_CATEGORIES.find((c) => c.id === id) || null
    }
  }
  return null
}

export function executeVoiceCommand(rawTranscript, ctx) {
  const clean = normalize(rawTranscript)
  if (!clean) {
    return { reply: 'Yes? Say a topic, question, or command.' }
  }

  // Help
  if (/(what can you do|^help$|commands)/.test(clean)) {
    return {
      reply:
        'Try saying: open roadmap, open arrays, open N-Queens, mark completed, filter hard, sort by difficulty, show my progress, or collapse.',
    }
  }

  // 1. Expand / Collapse roadmap
  if (/(collapse|close roadmap|hide roadmap|hide panel|close panel|go to sleep|^sleep$|^close$|^hide$|minimize)/.test(clean)) {
    ctx.setRoadmapExpanded(false)
    ctx.setSelectedCategoryId(null)
    ctx.setSelectedQuestionId(null)
    ctx.setPanelMode('jarvis')
    return { reply: 'Roadmap collapsed.' }
  }
  if (/(open roadmap|show roadmap|expand roadmap|^expand$|^open$|^start$|wake up|show dashboard|open dashboard|open dsa|show dsa|show topics|open topics|show all topics|open menu|launch)/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setPanelMode(ctx.selectedQuestion ? 'question' : ctx.selectedCategoryId ? 'category' : 'jarvis')
    return { reply: 'Roadmap online. All 18 topics are ready.' }
  }

  // 2. Progress status updates
  if (/(mark|set|make).*(complete|completed|done|solved|finish)|^(completed|done|solved|finished)$|i solved (it|this)/.test(clean)) {
    if (!ctx.selectedQuestion) {
      return { reply: 'Open a question first, then say mark completed.' }
    }
    ctx.setQuestionStatus(ctx.selectedQuestion.id, 'completed')
    return { reply: `Marked ${ctx.selectedQuestion.name} as completed.` }
  }
  if (/(mark|set|make).*(in progress|progress|working|started)|^in progress$/.test(clean)) {
    if (!ctx.selectedQuestion) {
      return { reply: 'Open a question first, then say mark in progress.' }
    }
    ctx.setQuestionStatus(ctx.selectedQuestion.id, 'in_progress')
    return { reply: `Marked ${ctx.selectedQuestion.name} as in progress.` }
  }
  if (/(mark|set|make).*(not started|reset|unsolve|incomplete)|^not started$/.test(clean)) {
    if (!ctx.selectedQuestion) {
      return { reply: 'Open a question first, then say mark not started.' }
    }
    ctx.setQuestionStatus(ctx.selectedQuestion.id, 'not_started')
    return { reply: `Reset ${ctx.selectedQuestion.name} to not started.` }
  }

  // 3. Layout, Zoom, Theme, Modals
  if (/(hierarchy|tree layout|elbow)/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setViewMode('hierarchy')
    return { reply: 'Switched to hierarchy view.' }
  }
  if (/(arc view|curved|network view|default layout|circle view)/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setViewMode('network')
    return { reply: 'Switched to curved arc view.' }
  }
  if (/(zoom in|make bigger|^bigger$)/.test(clean)) {
    ctx.zoomIn()
    return { reply: 'Zooming in.' }
  }
  if (/(zoom out|make smaller|^smaller$)/.test(clean)) {
    ctx.zoomOut()
    return { reply: 'Zooming out.' }
  }
  if (/reset zoom/.test(clean)) {
    ctx.resetZoom()
    return { reply: 'Zoom reset to 100 percent.' }
  }
  if (/(switch theme|change theme|toggle theme|midnight|teal theme|change color|dark mode)/.test(clean)) {
    ctx.toggleTheme()
    return { reply: 'Theme switched.' }
  }
  if (/(study plan|study goal|pace planner|planner)/.test(clean)) {
    ctx.openStudyPlan()
    return { reply: 'Opening your study pace planner.' }
  }
  if (/(progress brief|export report|progress report|^brief$|report)/.test(clean)) {
    ctx.openBrief()
    return { reply: 'Opening your DSA progress brief.' }
  }
  if (/(clear filter|reset filter|show all questions|remove filter)/.test(clean)) {
    ctx.clearFilters()
    return { reply: 'Filters cleared.' }
  }
  if (/(filter|show only|only)\s*easy|^easy$/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setFilterDifficulty('Easy')
    return { reply: 'Filtering for Easy questions.' }
  }
  if (/(filter|show only|only)\s*medium|^medium$/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setFilterDifficulty('Medium')
    return { reply: 'Filtering for Medium questions.' }
  }
  if (/(filter|show only|only)\s*hard|^hard$/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setFilterDifficulty('Hard')
    return { reply: 'Filtering for Hard questions.' }
  }
  if (/(filter|show only|only)\s*completed/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setFilterStatus('completed')
    return { reply: 'Showing completed questions.' }
  }
  if (/(filter|show only|only)\s*(in progress|progress)/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.setFilterStatus('in_progress')
    return { reply: 'Showing in-progress questions.' }
  }
  if (/sort.*(difficulty|easy)/.test(clean)) {
    ctx.setSortMode('diff-asc')
    return { reply: 'Sorting Easy to Hard.' }
  }
  if (/sort.*hard/.test(clean)) {
    ctx.setSortMode('diff-desc')
    return { reply: 'Sorting Hard to Easy.' }
  }
  if (/sort.*(name|alphabet)/.test(clean)) {
    ctx.setSortMode('name-asc')
    return { reply: 'Sorting alphabetically.' }
  }
  if (/sort.*(status|progress)/.test(clean)) {
    ctx.setSortMode('status')
    return { reply: 'Sorting by status.' }
  }
  if (/(open list|view list|all questions|show list)/.test(clean)) {
    ctx.setRoadmapExpanded(true)
    ctx.openTopicModal()
    return { reply: `Opening full list for ${ctx.selectedCategory.name}.` }
  }
  if (/(go back|back to topic|back to category|^back$)/.test(clean)) {
    ctx.backToCategory()
    return { reply: `Returning to ${ctx.selectedCategory.name}.` }
  }
  if (/(open search|^search$)/.test(clean)) {
    ctx.openSearch()
    return { reply: 'Search ready.' }
  }

  // 4. Recommendations / Progress stats
  if (/(what should i solve|next question|next problem|recommend|what next|^next$)/.test(clean)) {
    const stats = getCategoryStats(ctx.selectedCategory, ctx.progressMap)
    ctx.setRoadmapExpanded(true)
    if (stats.nextQuestion) {
      ctx.selectQuestion(stats.nextQuestion)
      return {
        reply: `Next up in ${ctx.selectedCategory.name}: ${stats.nextQuestion.name}, ${stats.nextQuestion.difficulty}, ${stats.nextQuestion.time} time.`,
      }
    }
  }
  if (/(my progress|how many solved|total solved|progress stats|status report|score)/.test(clean)) {
    const g = getGlobalStats(ctx.progressMap)
    return {
      reply: `You have solved ${g.completed} of ${g.total} problems, ${g.pct} percent, with ${g.inProgress} in progress.`,
    }
  }

  // 5. Category exact/short match FIRST (prevents "open binary search trees" matching "Binary Search" question)
  const matchedCat = findMatchingCategory(clean)
  const stripped = stripActionPrefix(clean)
  const exactCat =
    matchedCat &&
    (matchedCat.name.toLowerCase() === stripped ||
      matchedCat.shortName.toLowerCase() === stripped ||
      CATEGORY_ALIASES.find(([id]) => id === matchedCat.id)?.[1].includes(stripped))

  if (exactCat) {
    const s = getCategoryStats(matchedCat, ctx.progressMap)
    ctx.selectCategory(matchedCat.id)
    return {
      reply: `Opening ${matchedCat.name}. ${s.completed} of ${s.total} completed.`,
    }
  }

  // 6. Specific question match
  const matchedQ = findMatchingQuestion(clean)
  if (matchedQ) {
    ctx.selectQuestion(matchedQ)
    return {
      reply: `Opening ${matchedQ.name} in ${matchedQ.categoryName}. ${matchedQ.difficulty}, ${matchedQ.time} time, ${matchedQ.space} space.`,
    }
  }

  // 7. Loose category match
  if (matchedCat) {
    const s = getCategoryStats(matchedCat, ctx.progressMap)
    ctx.selectCategory(matchedCat.id)
    return {
      reply: `Opening ${matchedCat.name}. ${s.completed} of ${s.total} completed.`,
    }
  }

  // 8. Context-aware JARVIS AI Mentor fallback
  const reply = generateAIResponse(rawTranscript, {
    category: ctx.selectedCategory,
    question: ctx.selectedQuestion,
    progressMap: ctx.progressMap,
    agent: ctx.activeAgent,
  })
  ctx.appendChatMessage(rawTranscript, reply)
  return { reply }
}
