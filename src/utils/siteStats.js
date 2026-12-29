// Privacy-friendly, zero-backend visitor & engagement counter using Miles Hilliard's Count API.
// Uses honest production-only counting (localhost reads live totals without inflating them).

const API_BASE = 'https://countapi.mileshilliard.com/api/v1'
const KEYS = {
  views: 'pankajbagdwal_dsa_roadmap_views_v2',
  visitors: 'pankajbagdwal_dsa_roadmap_visitors_v2',
  engaged: 'pankajbagdwal_dsa_roadmap_engaged_v2',
}

const SESSION_VIEW_FLAG = 'jarvis-dsa-session-view-v2'
const UNIQUE_VISITOR_FLAG = 'jarvis-dsa-unique-visitor-v2'
const ENGAGED_USER_FLAG = 'jarvis-dsa-engaged-user-v2'
const STATS_CACHE_KEY = 'jarvis-dsa-site-stats-cache-v2'

function isLocalHost() {
  if (typeof window === 'undefined') return true
  const h = window.location.hostname
  return h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === ''
}

function readCachedStats() {
  try {
    const raw = window.localStorage.getItem(STATS_CACHE_KEY)
    if (!raw) return { views: null, visitors: null, engaged: null }
    const parsed = JSON.parse(raw)
    return {
      views: typeof parsed?.views === 'number' ? parsed.views : null,
      visitors: typeof parsed?.visitors === 'number' ? parsed.visitors : null,
      engaged: typeof parsed?.engaged === 'number' ? parsed.engaged : null,
    }
  } catch {
    return { views: null, visitors: null, engaged: null }
  }
}

function writeCachedStats(stats) {
  try {
    window.localStorage.setItem(STATS_CACHE_KEY, JSON.stringify(stats))
  } catch {
    // ignore storage errors
  }
}

async function callCounter(key, increment) {
  const op = increment ? 'hit' : 'get'
  try {
    const res = await fetch(`${API_BASE}/${op}/${key}`, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
    })
    if (res.status === 404) return 0
    if (!res.ok) return null
    const data = await res.json()
    const num = Number(data?.value)
    return Number.isFinite(num) ? num : null
  } catch {
    // Silently ignore if offline or blocked by ad-blocker
    return null
  }
}

function safeRemoveStorage(storage, key) {
  try {
    storage.removeItem(key)
  } catch {
    // ignore storage errors
  }
}

export function getInitialSiteStats() {
  return readCachedStats()
}

export async function recordVisitAndFetchStats() {
  const isLocal = isLocalHost()
  const cached = readCachedStats()

  let shouldIncView = false
  let shouldIncVisitor = false

  if (!isLocal) {
    try {
      if (!window.sessionStorage.getItem(SESSION_VIEW_FLAG)) {
        shouldIncView = true
        window.sessionStorage.setItem(SESSION_VIEW_FLAG, '1')
      }
      if (!window.localStorage.getItem(UNIQUE_VISITOR_FLAG)) {
        shouldIncVisitor = true
        window.localStorage.setItem(UNIQUE_VISITOR_FLAG, '1')
      }
    } catch {
      // ignore storage errors
    }
  }

  const [views, visitors, engaged] = await Promise.all([
    callCounter(KEYS.views, shouldIncView),
    callCounter(KEYS.visitors, shouldIncVisitor),
    callCounter(KEYS.engaged, false),
  ])

  // If a transient network error blocked an increment, allow retry on next load.
  if (shouldIncView && views === null) safeRemoveStorage(window.sessionStorage, SESSION_VIEW_FLAG)
  if (shouldIncVisitor && visitors === null) safeRemoveStorage(window.localStorage, UNIQUE_VISITOR_FLAG)

  const next = {
    views: views ?? cached.views,
    visitors: visitors ?? cached.visitors,
    engaged: engaged ?? cached.engaged,
  }
  writeCachedStats(next)
  return next
}

export async function recordEngagementOnce() {
  if (isLocalHost()) return null
  try {
    if (window.localStorage.getItem(ENGAGED_USER_FLAG)) return null
    window.localStorage.setItem(ENGAGED_USER_FLAG, '1')
  } catch {
    return null
  }
  const engaged = await callCounter(KEYS.engaged, true)
  if (engaged !== null) {
    const cached = readCachedStats()
    const next = { ...cached, engaged }
    writeCachedStats(next)
    return next
  }
  safeRemoveStorage(window.localStorage, ENGAGED_USER_FLAG)
  return null
}

export function formatCompactCount(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 10_000) return `${Math.round(n / 1_000)}k`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`
  return String(n)
}
