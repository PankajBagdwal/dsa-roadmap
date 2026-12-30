import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY)

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function getAuthRedirectUrl() {
  if (typeof window === 'undefined') return undefined
  return `${window.location.origin}${window.location.pathname}`
}

export async function signInWithOAuthProvider(provider) {
  if (!supabase) {
    return { error: { message: 'Supabase is not configured in this build.' } }
  }
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: getAuthRedirectUrl(),
    },
  })
  return { data, error }
}

export async function signInWithEmailPassword({ email, password }) {
  if (!supabase) {
    return { error: { message: 'Supabase is not configured in this build.' } }
  }
  return supabase.auth.signInWithPassword({ email: email.trim(), password })
}

export async function signUpWithEmailPassword({ email, password, fullName, goal }) {
  if (!supabase) {
    return { error: { message: 'Supabase is not configured in this build.' } }
  }
  return supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: getAuthRedirectUrl(),
      data: {
        full_name: fullName.trim(),
        goal,
      },
    },
  })
}

export async function sendPasswordResetEmail(email) {
  if (!supabase) {
    return { error: { message: 'Supabase is not configured in this build.' } }
  }
  return supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: getAuthRedirectUrl(),
  })
}

export async function signOutSupabase() {
  if (!supabase) return { error: null }
  return supabase.auth.signOut()
}

export async function fetchCloudUserBundle(userId) {
  if (!supabase || !userId) return { profile: null, progress: null, error: null }
  const [profileRes, progressRes] = await Promise.all([
    supabase
      .from('user_profiles')
      .select('user_id, display_name, goal, avatar_color, engaged_at, updated_at')
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('user_progress')
      .select('user_id, progress_map, history_map, prefs, chat_messages, updated_at')
      .eq('user_id', userId)
      .maybeSingle(),
  ])
  const error = profileRes.error || progressRes.error || null
  return {
    profile: profileRes.data || null,
    progress: progressRes.data || null,
    error,
  }
}

export async function upsertCloudProfile(userId, patch) {
  if (!supabase || !userId) return { data: null, error: null }
  return supabase
    .from('user_profiles')
    .upsert(
      {
        user_id: userId,
        display_name: patch.display_name,
        goal: patch.goal,
        avatar_color: patch.avatar_color,
      },
      { onConflict: 'user_id' }
    )
    .select('user_id, display_name, goal, avatar_color, updated_at')
    .single()
}

export async function upsertCloudProgress(userId, payload) {
  if (!supabase || !userId) return { data: null, error: null }
  return supabase.from('user_progress').upsert(
    {
      user_id: userId,
      progress_map: payload.progressMap || {},
      history_map: payload.historyMap || {},
      prefs: payload.prefs || {},
      chat_messages: Array.isArray(payload.chatMessages) ? payload.chatMessages.slice(-40) : [],
    },
    { onConflict: 'user_id' }
  )
}

export async function fetchCloudSiteMetrics() {
  if (!supabase) return null
  try {
    const { data, error } = await supabase
      .from('site_metrics')
      .select('total_users, engaged_users')
      .eq('id', 1)
      .maybeSingle()
    if (error || !data) return null
    return {
      visitors: Number.isFinite(Number(data.total_users)) ? Number(data.total_users) : null,
      engaged: Number.isFinite(Number(data.engaged_users)) ? Number(data.engaged_users) : null,
    }
  } catch {
    return null
  }
}

export async function markCloudUserEngaged(userId) {
  if (!supabase || !userId) return false
  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({ engaged_at: new Date().toISOString() })
      .eq('user_id', userId)
      .is('engaged_at', null)
    return !error
  } catch {
    return false
  }
}

export async function deleteCloudUserData(userId) {
  if (!supabase || !userId) return { error: null }
  const [p1, p2] = await Promise.all([
    supabase.from('user_progress').delete().eq('user_id', userId),
    supabase.from('user_profiles').delete().eq('user_id', userId),
  ])
  return { error: p1.error || p2.error || null }
}

export function formatAuthErrorMessage(err, providerLabel) {
  const msg = String(err?.message || err || '').trim()
  if (!msg) return 'Authentication failed. Please try again.'
  const lower = msg.toLowerCase()
  if (lower.includes('unsupported provider') || lower.includes('provider is not enabled')) {
    return `${providerLabel || 'This OAuth provider'} isn't enabled in Supabase yet. Enable it in Supabase Dashboard → Authentication → Providers (or use Email / Guest).`
  }
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address first — check your inbox for the verification link.'
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Switch to Sign In.'
  }
  if (lower.includes('password should be at least')) {
    return 'Password must be at least 6 characters long.'
  }
  return msg
}

export function buildProfileFromUser(user, row) {
  const meta = user?.user_metadata || {}
  const email = user?.email || ''
  const rawName =
    row?.display_name ||
    meta.full_name ||
    meta.name ||
    meta.user_name ||
    (email ? email.split('@')[0] : 'Learner')
  const rawHandle =
    meta.user_name ||
    meta.preferred_username ||
    (email ? email.split('@')[0] : 'user')
  const provider =
    user?.app_metadata?.provider ||
    (Array.isArray(user?.identities) && user.identities[0]?.provider) ||
    'email'
  return {
    id: user.id,
    name: String(rawName).trim() || 'Learner',
    username: String(rawHandle).trim().toLowerCase().replace(/^@+/, ''),
    email,
    goal: row?.goal || meta.goal || 'Placements',
    avatarColor: row?.avatar_color || 'teal',
    avatarUrl: meta.avatar_url || meta.picture || null,
    engagedAt: row?.engaged_at || null,
    provider,
    createdAt: user.created_at || null,
    isCloud: true,
  }
}
