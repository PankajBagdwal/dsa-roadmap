import { DSA_CATEGORIES_PART_1 } from './dsaQuestionsPart1'
import { DSA_CATEGORIES_PART_2 } from './dsaQuestionsPart2'

// Build full normalized DSA categories and questions list from Parts 1 & 2
export const DSA_CATEGORIES = [...DSA_CATEGORIES_PART_1, ...DSA_CATEGORIES_PART_2].map(
  (cat, catIdx) => {
    const questions = cat.questions.map((tuple, qIdx) => {
      const [name, difficulty, description, approach, time, space, lcSlug] = tuple
      return {
        id: `${cat.id}-q${qIdx + 1}`,
        name,
        categoryId: cat.id,
        categoryName: cat.name,
        difficulty,
        description,
        approach,
        time,
        space,
        verifiedUrl: lcSlug ? `https://leetcode.com/problems/${lcSlug}/` : null,
        platform: lcSlug ? 'LeetCode' : null,
      }
    })
    return {
      id: cat.id,
      index: catIdx,
      name: cat.name,
      shortName: cat.shortName,
      icon: cat.icon,
      questions,
    }
  }
)

export const TOTAL_QUESTIONS_COUNT = DSA_CATEGORIES.reduce(
  (sum, c) => sum + c.questions.length,
  0
)

export const STORAGE_KEY = 'jarvis-dsa-progress-v1'
export const HISTORY_STORAGE_KEY = 'jarvis-dsa-history-v1'
export const PREFS_STORAGE_KEY = 'jarvis-dsa-prefs-v1'
export const CHAT_STORAGE_KEY = 'jarvis-dsa-chat-v1'

export function getScopedStorageKeys(accountId) {
  if (!accountId || accountId === 'guest') {
    return {
      progress: STORAGE_KEY,
      history: HISTORY_STORAGE_KEY,
      prefs: PREFS_STORAGE_KEY,
      chat: CHAT_STORAGE_KEY,
      code: 'jarvis-dsa-code-v1',
      notes: 'jarvis-dsa-notes-v1',
    }
  }
  const prefix = `jarvis-dsa-u:${accountId}`
  return {
    progress: `${prefix}:progress-v1`,
    history: `${prefix}:history-v1`,
    prefs: `${prefix}:prefs-v1`,
    chat: `${prefix}:chat-v1`,
    code: `${prefix}:code-v1`,
    notes: `${prefix}:notes-v1`,
  }
}

export function loadJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function saveJsonStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage quota errors
  }
}

export function removeJsonStorage(key) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export function loadProgressMap() {
  const data = loadJsonStorage(STORAGE_KEY, {})
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {}
}

export function saveProgressMap(map) {
  saveJsonStorage(STORAGE_KEY, map)
}

export function loadHistoryMap() {
  const data = loadJsonStorage(HISTORY_STORAGE_KEY, {})
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {}
}

export function saveHistoryMap(map) {
  saveJsonStorage(HISTORY_STORAGE_KEY, map)
}

export function getStatus(progressMap, questionId) {
  return progressMap[questionId] || 'not_started'
}

export function getCategoryStats(category, progressMap) {
  let completed = 0
  let inProgress = 0
  let easy = 0
  let medium = 0
  let hard = 0

  for (const q of category.questions) {
    const st = getStatus(progressMap, q.id)
    if (st === 'completed') completed++
    else if (st === 'in_progress') inProgress++

    if (q.difficulty === 'Easy') easy++
    else if (q.difficulty === 'Medium') medium++
    else hard++
  }

  const total = category.questions.length
  const remaining = total - completed
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  const nextQuestion =
    category.questions.find((q) => getStatus(progressMap, q.id) === 'in_progress') ||
    category.questions.find((q) => getStatus(progressMap, q.id) === 'not_started') ||
    category.questions[0]

  return { total, completed, inProgress, remaining, easy, medium, hard, pct, nextQuestion }
}

export function getGlobalStats(progressMap) {
  let completed = 0
  let inProgress = 0
  let easy = 0
  let medium = 0
  let hard = 0
  let easySolved = 0
  let mediumSolved = 0
  let hardSolved = 0
  for (const cat of DSA_CATEGORIES) {
    const s = getCategoryStats(cat, progressMap)
    completed += s.completed
    inProgress += s.inProgress
    easy += s.easy
    medium += s.medium
    hard += s.hard
    for (const q of cat.questions) {
      if (getStatus(progressMap, q.id) === 'completed') {
        if (q.difficulty === 'Easy') easySolved++
        else if (q.difficulty === 'Medium') mediumSolved++
        else hardSolved++
      }
    }
  }
  const total = TOTAL_QUESTIONS_COUNT
  const remaining = total - completed
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  return { total, completed, inProgress, remaining, easy, medium, hard, easySolved, mediumSolved, hardSolved, pct }
}

// Compute 24-column dotted distribution chart reflecting category or global difficulty/progress
export function makeProgressColumns(stats) {
  const cols = 24
  const easyW = stats.easy / Math.max(1, stats.total)
  const medW = stats.medium / Math.max(1, stats.total)
  const hardW = stats.hard / Math.max(1, stats.total)
  const solvedRatio = stats.completed / Math.max(1, stats.total)
  const activeRatio = (stats.completed + stats.inProgress * 0.5) / Math.max(1, stats.total)

  return Array.from({ length: cols }).map((_, i) => {
    const x = i / (cols - 1)
    // 3 gentle bell lobes corresponding to Easy (left), Medium (mid), Hard (right)
    const eLobe = Math.exp(-Math.pow((x - 0.2) / 0.16, 2)) * (0.4 + easyW * 1.35)
    const mLobe = Math.exp(-Math.pow((x - 0.52) / 0.18, 2)) * (0.5 + medW * 1.45)
    const hLobe = Math.exp(-Math.pow((x - 0.82) / 0.15, 2)) * (0.35 + hardW * 1.35)
    const height = Math.max(1, Math.min(8, Math.round((eLobe + mLobe + hLobe) * 5.2 + 0.5)))
    const lit = x <= solvedRatio ? 'green' : x <= activeRatio ? 'teal' : 'dim'
    return { height, lit }
  })
}

export const AI_AGENTS = [
  { id: 'my-agent', name: 'DSA Mentor', role: 'Pattern Guide', tone: 'Explains optimal approaches, intuition & edge cases' },
  { id: 'complexity', name: 'Big-O Auditor', role: 'Complexity Analyst', tone: 'Breaks down tight time & space bounds' },
  { id: 'interview', name: 'Interview Coach', role: 'Mock Lead', tone: 'Gives hints, follow-ups & dry-run tips' },
  { id: 'planner', name: 'Study Planner', role: 'Roadmap AI', tone: 'Recommends your optimal next problem sequence' },
]

export const DATA_SOURCES = [
  { id: 'roadmap', name: 'DSA Roadmap Index', records: `${TOTAL_QUESTIONS_COUNT} problems`, enabled: true },
  { id: 'progress', name: 'Local Progress Store', records: 'Live sync', enabled: true },
  { id: 'patterns', name: 'Complexity Engine', records: '18 topics', enabled: true },
]

export function generateAIResponse(query, context) {
  const q = query.toLowerCase()
  const { category, question, progressMap, agent } = context
  const catStats = getCategoryStats(category, progressMap)
  const globalStats = getGlobalStats(progressMap)
  const prefix =
    agent.id === 'complexity'
      ? '[Big-O]'
      : agent.id === 'interview'
        ? '[Coach]'
        : agent.id === 'planner'
          ? '[Plan]'
          : '[JARVIS]'

  if (q.includes('next') || q.includes('recommend') || q.includes('start') || q.includes('solve')) {
    const next = catStats.nextQuestion
    return `${prefix} Next recommended problem in ${category.name}: "${next.name}" (${next.difficulty}, ${next.time} time / ${next.space} space). Approach: ${next.approach}`
  }
  if (q.includes('complex') || q.includes('time') || q.includes('space') || q.includes('big')) {
    if (question) {
      return `${prefix} "${question.name}" runs in ${question.time} time and ${question.space} space. Key idea: ${question.approach}`
    }
    return `${prefix} In ${category.name}, select any question node on the right arc to inspect its exact Time & Space complexity and optimal pattern.`
  }
  if (q.includes('progress') || q.includes('complete') || q.includes('stat') || q.includes('how many')) {
    return `${prefix} Overall progress: ${globalStats.completed}/${globalStats.total} completed (${globalStats.pct}%), ${globalStats.inProgress} in progress. ${category.name}: ${catStats.completed}/${catStats.total} done (${catStats.easy} Easy / ${catStats.medium} Med / ${catStats.hard} Hard).`
  }
  if (question && (q.includes('hint') || q.includes('explain') || q.includes('approach') || q.includes('this'))) {
    return `${prefix} ${question.name} (${question.difficulty}): ${question.description} Expected approach: ${question.approach}`
  }
  if (question) {
    return `${prefix} Focused on "${question.name}" (${category.name} • ${question.difficulty}). Expected approach: ${question.approach} Complexity: ${question.time} time, ${question.space} space.`
  }
  return `${prefix} Currently viewing ${category.name} (${catStats.total} problems: ${catStats.completed} completed, ${catStats.remaining} remaining). Recommended next: "${catStats.nextQuestion.name}". Click any question node to inspect approach and complexities.`
}
