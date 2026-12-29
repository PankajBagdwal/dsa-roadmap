// Local-only user accounts & session manager for GitHub Pages (zero backend).
// Data lives exclusively in this browser's localStorage and does not sync across devices.
import {
  getScopedStorageKeys,
  loadJsonStorage,
  removeJsonStorage,
  saveJsonStorage,
  TOTAL_QUESTIONS_COUNT,
} from '../data/dsaData'

export const ACCOUNTS_STORAGE_KEY = 'jarvis-dsa-accounts-v1'
export const SESSION_STORAGE_KEY = 'jarvis-dsa-session-v1'

export const AVATAR_PALETTES = [
  { id: 'teal', label: 'Teal', bg: 'rgba(34, 88, 92, 0.72)', border: 'rgba(92, 183, 178, 0.62)', text: '#C8F0EC' },
  { id: 'ivory', label: 'Ivory', bg: 'rgba(84, 72, 48, 0.68)', border: 'rgba(226, 209, 178, 0.62)', text: '#F4E9D2' },
  { id: 'sage', label: 'Sage', bg: 'rgba(30, 74, 56, 0.72)', border: 'rgba(83, 184, 136, 0.58)', text: '#C4EED8' },
  { id: 'slate', label: 'Slate', bg: 'rgba(42, 58, 86, 0.72)', border: 'rgba(130, 162, 214, 0.58)', text: '#D4E1F8' },
  { id: 'amber', label: 'Copper', bg: 'rgba(88, 54, 42, 0.7)', border: 'rgba(214, 150, 92, 0.58)', text: '#F4DEC8' },
]

export const FOCUS_GOALS = [
  'Placements',
  'FAANG Prep',
  'Daily Practice',
  'Interview Sprint',
]

export function getAvatarPalette(colorId) {
  return AVATAR_PALETTES.find((p) => p.id === colorId) || AVATAR_PALETTES[0]
}

export function getInitials(name) {
  const cleaned = String(name || '').trim()
  if (!cleaned) return 'G'
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function normalizeUsername(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
}

function makeAccountId() {
  return `acc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

function fallbackHash(str) {
  let h1 = 0xdeadbeef ^ str.length
  let h2 = 0x41c6ce57 ^ str.length
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return `fnv:${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`
}

export async function hashPasscode(passcode, salt) {
  const trimmed = String(passcode || '')
  if (!trimmed) return null
  const input = `${salt}::${trimmed}`
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(input)
      const buf = await window.crypto.subtle.digest('SHA-256', encoded)
      const hex = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
      return `sha256:${hex}`
    }
  } catch {
    // fall through to deterministic fallback
  }
  return fallbackHash(input)
}

export function loadAccounts() {
  const raw = loadJsonStorage(ACCOUNTS_STORAGE_KEY, [])
  if (!Array.isArray(raw)) return []
  return raw.filter((a) => a && typeof a === 'object' && a.id && a.username)
}

export function saveAccounts(accounts) {
  saveJsonStorage(ACCOUNTS_STORAGE_KEY, accounts)
}

export function loadSession() {
  const raw = loadJsonStorage(SESSION_STORAGE_KEY, null)
  if (!raw || typeof raw !== 'object') return null
  if (raw.mode === 'guest') return { mode: 'guest', accountId: null, enteredAt: raw.enteredAt || new Date().toISOString() }
  if (raw.mode === 'account' && raw.accountId) {
    const exists = loadAccounts().some((a) => a.id === raw.accountId)
    if (exists) {
      return { mode: 'account', accountId: raw.accountId, enteredAt: raw.enteredAt || new Date().toISOString() }
    }
  }
  return null
}

export function saveSession(session) {
  if (!session) {
    removeJsonStorage(SESSION_STORAGE_KEY)
    return
  }
  saveJsonStorage(SESSION_STORAGE_KEY, session)
}

export function clearSession() {
  removeJsonStorage(SESSION_STORAGE_KEY)
}

export function getProgressSummaryForAccount(accountId) {
  const keys = getScopedStorageKeys(accountId)
  const map = loadJsonStorage(keys.progress, {})
  let completed = 0
  let inProgress = 0
  if (map && typeof map === 'object' && !Array.isArray(map)) {
    for (const st of Object.values(map)) {
      if (st === 'completed') completed++
      else if (st === 'in_progress') inProgress++
    }
  }
  const pct = TOTAL_QUESTIONS_COUNT > 0 ? Math.round((completed / TOTAL_QUESTIONS_COUNT) * 100) : 0
  return { completed, inProgress, total: TOTAL_QUESTIONS_COUNT, pct }
}

export async function createLocalAccount({
  name,
  username,
  email = '',
  goal = 'Placements',
  avatarColor = 'teal',
  passcode = '',
  importGuest = false,
}) {
  const cleanName = String(name || '').trim()
  const cleanUsername = normalizeUsername(username)
  const cleanEmail = String(email || '').trim()
  const cleanPass = String(passcode || '')

  if (cleanName.length < 2) {
    return { error: 'Enter your full name (at least 2 characters).' }
  }
  if (!/^[a-z0-9._-]{3,24}$/.test(cleanUsername)) {
    return { error: 'Username must be 3–24 characters using letters, numbers, ".", "_", or "-".' }
  }
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { error: 'Enter a valid email address, or leave it blank.' }
  }
  if (cleanPass && cleanPass.length < 4) {
    return { error: 'Optional passcode must be at least 4 characters.' }
  }

  const accounts = loadAccounts()
  if (accounts.some((a) => normalizeUsername(a.username) === cleanUsername)) {
    return { error: `Username "@${cleanUsername}" is already taken on this browser.` }
  }

  const id = makeAccountId()
  const salt = `${id}_${Date.now()}`
  const passcodeHash = cleanPass ? await hashPasscode(cleanPass, salt) : null
  const now = new Date().toISOString()

  const account = {
    id,
    name: cleanName,
    username: cleanUsername,
    email: cleanEmail,
    goal: FOCUS_GOALS.includes(goal) ? goal : FOCUS_GOALS[0],
    avatarColor: AVATAR_PALETTES.some((p) => p.id === avatarColor) ? avatarColor : 'teal',
    passcodeSalt: passcodeHash ? salt : null,
    passcodeHash,
    createdAt: now,
    lastLoginAt: now,
  }

  if (importGuest) {
    const guestKeys = getScopedStorageKeys('guest')
    const targetKeys = getScopedStorageKeys(id)
    const guestProgress = loadJsonStorage(guestKeys.progress, null)
    const guestHistory = loadJsonStorage(guestKeys.history, null)
    const guestPrefs = loadJsonStorage(guestKeys.prefs, null)
    const guestChat = loadJsonStorage(guestKeys.chat, null)
    if (guestProgress && typeof guestProgress === 'object') saveJsonStorage(targetKeys.progress, guestProgress)
    if (guestHistory && typeof guestHistory === 'object') saveJsonStorage(targetKeys.history, guestHistory)
    if (guestPrefs && typeof guestPrefs === 'object') saveJsonStorage(targetKeys.prefs, guestPrefs)
    if (Array.isArray(guestChat)) saveJsonStorage(targetKeys.chat, guestChat)
  }

  const nextAccounts = [...accounts, account]
  saveAccounts(nextAccounts)
  const session = { mode: 'account', accountId: id, enteredAt: now }
  saveSession(session)

  return { account, accounts: nextAccounts, session }
}

export async function verifyLocalSignIn({ username, passcode = '' }) {
  const cleanUsername = normalizeUsername(username)
  if (!cleanUsername) return { error: 'Enter your username to sign in.' }

  const accounts = loadAccounts()
  const idx = accounts.findIndex((a) => normalizeUsername(a.username) === cleanUsername)
  if (idx === -1) {
    return { error: `No local account found for "@${cleanUsername}". Create one or continue as guest.` }
  }

  const account = accounts[idx]
  if (account.passcodeHash) {
    if (!String(passcode || '')) {
      return { error: 'Enter the passcode for this account.', needsPasscode: true }
    }
    const candidate = await hashPasscode(passcode, account.passcodeSalt || account.id)
    if (candidate !== account.passcodeHash) {
      return { error: 'Incorrect passcode. Please try again.' }
    }
  }

  const now = new Date().toISOString()
  const updated = { ...account, lastLoginAt: now }
  const nextAccounts = [...accounts]
  nextAccounts[idx] = updated
  saveAccounts(nextAccounts)

  const session = { mode: 'account', accountId: updated.id, enteredAt: now }
  saveSession(session)
  return { account: updated, accounts: nextAccounts, session }
}

export async function updateLocalAccount(accountId, patch) {
  const accounts = loadAccounts()
  const idx = accounts.findIndex((a) => a.id === accountId)
  if (idx === -1) return { error: 'Account not found.' }

  const current = accounts[idx]
  const nextName = patch.name !== undefined ? String(patch.name).trim() : current.name
  const nextEmail = patch.email !== undefined ? String(patch.email).trim() : current.email

  if (nextName.length < 2) {
    return { error: 'Display name must be at least 2 characters.' }
  }
  if (nextEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
    return { error: 'Enter a valid email address, or leave it blank.' }
  }

  let passcodeSalt = current.passcodeSalt || null
  let passcodeHash = current.passcodeHash || null

  if (patch.removePasscode) {
    passcodeSalt = null
    passcodeHash = null
  } else if (patch.newPasscode) {
    if (String(patch.newPasscode).length < 4) {
      return { error: 'New passcode must be at least 4 characters.' }
    }
    passcodeSalt = `${accountId}_${Date.now()}`
    passcodeHash = await hashPasscode(patch.newPasscode, passcodeSalt)
  }

  const updated = {
    ...current,
    name: nextName,
    email: nextEmail,
    goal: FOCUS_GOALS.includes(patch.goal) ? patch.goal : current.goal,
    avatarColor: AVATAR_PALETTES.some((p) => p.id === patch.avatarColor)
      ? patch.avatarColor
      : current.avatarColor,
    passcodeSalt,
    passcodeHash,
  }

  const nextAccounts = [...accounts]
  nextAccounts[idx] = updated
  saveAccounts(nextAccounts)
  return { account: updated, accounts: nextAccounts }
}

export function deleteLocalAccount(accountId) {
  const keys = getScopedStorageKeys(accountId)
  removeJsonStorage(keys.progress)
  removeJsonStorage(keys.history)
  removeJsonStorage(keys.prefs)
  removeJsonStorage(keys.chat)

  const nextAccounts = loadAccounts().filter((a) => a.id !== accountId)
  saveAccounts(nextAccounts)
  return nextAccounts
}

export function formatShortDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}
