import {
  fetchCloudSiteMetrics,
  isSupabaseConfigured,
  markCloudUserEngaged,
} from '../lib/supabase'

// Hybrid site analytics:
// - views: total tab-session views (Count API v2, production-only increments)
// - visitors ("users"): exact unique signed-in accounts from Supabase public.site_metrics (1 per account ID!)
// - engaged: exact unique signed-in accounts with engaged_at stamped (1 per account ID!)

const API_BASE = 'https://countapi.mileshilliard.com/api/v1'
const VIEWS_KEY = 'pankajbagdwal_dsa_roadmap_views_v2'

const SESSION_VIEW_FLAG = 'jarvis-dsa-session-view-v2'
const STATS_CACHE_KEY = 'jarvis-dsa-site-stats-cache-v3'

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
  if (!isLocal) {
    try {
      if (!window.sessionStorage.getItem(SESSION_VIEW_FLAG)) {
        shouldIncView = true
        window.sessionStorage.setItem(SESSION_VIEW_FLAG, '1')
      }
    } catch {
      // ignore storage errors
    }
  }

  const [views, cloudMetrics] = await Promise.all([
    callCounter(VIEWS_KEY, shouldIncView),
    isSupabaseConfigured ? fetchCloudSiteMetrics() : Promise.resolve(null),
  ])

  if (shouldIncView && views === null) safeRemoveStorage(window.sessionStorage, SESSION_VIEW_FLAG)

  const next = {
    views: views ?? cached.views,
    visitors: cloudMetrics?.visitors ?? cached.visitors,
    engaged: cloudMetrics?.engaged ?? cached.engaged,
  }
  writeCachedStats(next)
  return next
}

export async function refreshAccountMetrics() {
  if (!isSupabaseConfigured) return null
  const cloudMetrics = await fetchCloudSiteMetrics()
  if (!cloudMetrics) return null
  const cached = readCachedStats()
  const next = {
    views: cached.views,
    visitors: cloudMetrics.visitors ?? cached.visitors,
    engaged: cloudMetrics.engaged ?? cached.engaged,
  }
  writeCachedStats(next)
  return next
}

export async function recordAccountEngagement(userId) {
  if (!userId || !isSupabaseConfigured) return null
  const ok = await markCloudUserEngaged(userId)
  if (!ok) return null
  return refreshAccountMetrics()
}

export function formatCompactCount(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '—'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 10_000) return `${Math.round(n / 1_000)}k`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`
  return String(n)
}
