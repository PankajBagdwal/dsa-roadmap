import { useEffect, useMemo, useState } from 'react'
import { formatCompactCount } from '../utils/siteStats'
import {
  AVATAR_PALETTES,
  createLocalAccount,
  FOCUS_GOALS,
  getAvatarPalette,
  getInitials,
  getProgressSummaryForAccount,
  normalizeUsername,
  verifyLocalSignIn,
} from '../utils/userAuth'
import { BrandLogoIcon } from './Icons'
import { JarvisCore } from './JarvisCore'

function LockIcon({ className = 'w-3 h-3' }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none">
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.25" />
      <path d="M5.5 7V5.2A2.5 2.5 0 0 1 10.5 5.2V7" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export function LoginPage({
  accounts,
  siteStats,
  theme = 'teal',
  initialTab = 'signin',
  preselectedUsername = '',
  onSignedIn,
  onContinueGuest,
}) {
  const [tab, setTab] = useState(initialTab)
  const [username, setUsername] = useState(preselectedUsername || '')
  const [passcode, setPasscode] = useState('')
  const [fullName, setFullName] = useState('')
  const [signupUsername, setSignupUsername] = useState('')
  const [email, setEmail] = useState('')
  const [goal, setGoal] = useState(FOCUS_GOALS[0])
  const [avatarColor, setAvatarColor] = useState('teal')
  const [signupPasscode, setSignupPasscode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const guestSummary = useMemo(() => getProgressSummaryForAccount('guest'), [])
  const hasGuestProgress = guestSummary.completed > 0 || guestSummary.inProgress > 0
  const [importGuest, setImportGuest] = useState(hasGuestProgress)

  const accountSummaries = useMemo(
    () =>
      accounts.map((acc) => ({
        account: acc,
        summary: getProgressSummaryForAccount(acc.id),
      })),
    [accounts]
  )

  useEffect(() => {
    setTab(initialTab)
    setError('')
  }, [initialTab])

  useEffect(() => {
    if (preselectedUsername) {
      setUsername(preselectedUsername)
      setPasscode('')
      setTab('signin')
      setError('')
    }
  }, [preselectedUsername])

  const selectedQuickAccount = useMemo(() => {
    const norm = normalizeUsername(username)
    if (!norm) return null
    return accounts.find((a) => normalizeUsername(a.username) === norm) || null
  }, [accounts, username])

  const handleQuickSelect = async (acc) => {
    setError('')
    setUsername(acc.username)
    setPasscode('')
    if (!acc.passcodeHash) {
      setBusy(true)
      const res = await verifyLocalSignIn({ username: acc.username, passcode: '' })
      setBusy(false)
      if (res.error) setError(res.error)
      else onSignedIn(res)
    }
  }

  const handleSignInSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await verifyLocalSignIn({ username, passcode })
    setBusy(false)
    if (res.error) {
      setError(res.error)
      return
    }
    onSignedIn(res)
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await createLocalAccount({
      name: fullName,
      username: signupUsername,
      email,
      goal,
      avatarColor,
      passcode: signupPasscode,
      importGuest: hasGuestProgress && importGuest,
    })
    setBusy(false)
    if (res.error) {
      setError(res.error)
      return
    }
    onSignedIn(res)
  }

  return (
    <div
      className={`dashboard-canvas select-none overflow-y-auto lg:overflow-hidden mobile-scroll ${theme === 'midnight' ? 'theme-midnight' : ''}`}
    >
      <div className="dashboard-vignette fixed inset-0 pointer-events-none" />

      {/* Top minimal brand bar */}
      <header className="relative lg:absolute top-0 left-0 right-0 z-30 h-[58px] lg:h-[66px] px-4 lg:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <BrandLogoIcon className="w-[26px] h-[26px] lg:w-[30px] lg:h-[30px]" />
          <span className="text-[13.5px] lg:text-[14.5px] font-semibold text-[#F0E9DC] tracking-[0.01em] leading-none">
            DSA Roadmap
          </span>
        </div>

        <button
          type="button"
          onClick={onContinueGuest}
          className="h-[32px] px-3 lg:px-3.5 rounded-[8px] border border-white/[0.12] bg-[#0B1417]/80 hover:border-[#DFD5B7]/45 text-[11px] lg:text-[11.5px] text-[#DCE6E8] hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <span className="hidden sm:inline">Continue as </span>Guest →
        </button>
      </header>

      {/* Main split welcome + auth grid */}
      <main className="relative z-10 min-h-[calc(100dvh-58px)] lg:h-full w-full flex flex-col lg:flex-row items-center justify-start lg:justify-center px-4 sm:px-6 lg:px-14 pt-2 lg:pt-[60px] pb-6 lg:pb-[44px]">
        <div className="w-full max-w-[1080px] grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center">
          {/* Compact Mobile Orb Header (visible only below lg so phone users see JARVIS immediately!) */}
          <div className="flex lg:hidden flex-col items-center text-center pt-1">
            <div className="flex items-center gap-2.5">
              <span className="h-[1px] w-5 bg-gradient-to-r from-transparent to-[#6FB7C8]/65" />
              <span
                className="text-[15px] font-semibold tracking-[0.32em] pl-[0.32em] text-[#E6F4F7]"
                style={{ fontFamily: "'Orbitron', sans-serif" }}
              >
                JARVIS
              </span>
              <span className="h-[1px] w-5 bg-gradient-to-l from-transparent to-[#6FB7C8]/65" />
            </div>
            <span className="mt-0.5 text-[7.5px] tracking-[0.34em] pl-[0.34em] text-[#7D9EA6] uppercase">
              Neural Core
            </span>
            <div className="my-1.5 flex items-center justify-center">
              <JarvisCore size={126} voiceState="idle" />
            </div>
            <p className="text-[11.5px] text-[#8CA2A6] max-w-[290px] leading-snug">
              18 DSA topics · 235 problems · saved locally on this device.
            </p>
          </div>

          {/* Desktop Left Showcase Column */}
          <section className="hidden lg:flex lg:col-span-6 flex-col items-center text-center">
            <div className="mb-1 flex flex-col items-center">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-[#6FB7C8]/65" />
                <span
                  className="text-[20px] font-semibold tracking-[0.34em] pl-[0.34em] text-[#E6F4F7]"
                  style={{ fontFamily: "'Orbitron', sans-serif" }}
                >
                  JARVIS
                </span>
                <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-[#6FB7C8]/65" />
              </div>
              <span className="mt-1 text-[8.5px] tracking-[0.36em] pl-[0.36em] text-[#7D9EA6] uppercase">
                Neural Core
              </span>
            </div>

            <div className="my-2 flex items-center justify-center">
              <JarvisCore size={228} voiceState="idle" />
            </div>

            <h1 className="mt-2 text-[25px] font-medium tracking-[-0.02em] text-[#EEF4F5] leading-snug max-w-[400px]">
              Your personal DSA workspace, built to persist.
            </h1>
            <p className="mt-2 text-[12.5px] text-[#8CA2A6] max-w-[380px] leading-relaxed">
              Sign in to a local learner profile to keep your 235-problem progress, completion history, and study pace isolated on this browser.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2 text-[10.5px] text-[#A9BDC0]">
              <span className="px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.08]">
                18 Topics · 235 Questions
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.08]">
                Multi-Profile Progress
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.08]">
                Voice-Enabled JARVIS
              </span>
            </div>
          </section>

          {/* Right Auth Card */}
          <section className="lg:col-span-6 w-full max-w-[440px] mx-auto">
            <div className="right-panel-surface rounded-[18px] lg:rounded-[20px] p-4 sm:p-6 lg:max-h-[calc(100dvh-116px)] lg:overflow-y-auto no-scrollbar">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-[19px] font-medium text-[#EEF4F5] tracking-[-0.015em]">
                    {tab === 'signin' ? 'Sign in to DSA Roadmap' : 'Create local profile'}
                  </h2>
                  <p className="text-[11px] text-[#83999D] mt-0.5">
                    {tab === 'signin'
                      ? 'Choose a saved profile or enter your handle.'
                      : 'Each account keeps its own roadmap progress.'}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] tracking-[0.05em] uppercase border border-[#5CB7B2]/35 bg-[#122D31]/70 text-[#8FD4D0] shrink-0 mt-0.5">
                  Local Only
                </span>
              </div>

              {/* Segmented Tabs */}
              <div className="grid grid-cols-2 p-1 rounded-[10px] bg-[#070E11]/90 border border-white/[0.08] mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setTab('signin')
                    setError('')
                  }}
                  className={[
                    'py-1.5 rounded-[7px] text-[11.5px] font-medium transition-colors cursor-pointer',
                    tab === 'signin'
                      ? 'bg-[#1D3539] text-[#F4ECE0] border border-[#DFD5B7]/40'
                      : 'text-[#89A0A4] hover:text-white border border-transparent',
                  ].join(' ')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup')
                    setError('')
                  }}
                  className={[
                    'py-1.5 rounded-[7px] text-[11.5px] font-medium transition-colors cursor-pointer',
                    tab === 'signup'
                      ? 'bg-[#1D3539] text-[#F4ECE0] border border-[#DFD5B7]/40'
                      : 'text-[#89A0A4] hover:text-white border border-transparent',
                  ].join(' ')}
                >
                  Create Account
                </button>
              </div>

              {tab === 'signin' ? (
                <div className="space-y-4">
                  {/* Saved Local Accounts Quick Picker */}
                  {accountSummaries.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] uppercase tracking-[0.08em] text-[#789094]">
                        Saved on this browser
                      </div>
                      <div className="space-y-1.5 max-h-[150px] overflow-y-auto no-scrollbar">
                        {accountSummaries.map(({ account, summary }) => {
                          const pal = getAvatarPalette(account.avatarColor)
                          const isSelected = normalizeUsername(username) === normalizeUsername(account.username)
                          return (
                            <button
                              key={account.id}
                              type="button"
                              onClick={() => handleQuickSelect(account)}
                              className={[
                                'w-full px-3 py-2 rounded-[10px] flex items-center justify-between gap-2.5 text-left border transition-colors cursor-pointer',
                                isSelected
                                  ? 'bg-[#182B2E] border-[#DFD5B7]/50'
                                  : 'bg-[#081215]/75 border-white/[0.07] hover:border-[#6EA4A8]/45',
                              ].join(' ')}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 border"
                                  style={{ background: pal.bg, borderColor: pal.border, color: pal.text }}
                                >
                                  {getInitials(account.name)}
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[12px] font-medium text-[#EEF4F5] truncate">
                                      {account.name}
                                    </span>
                                    {account.passcodeHash && (
                                      <LockIcon className="w-3 h-3 text-[#C9AE7D] shrink-0" />
                                    )}
                                  </div>
                                  <div className="text-[10px] text-[#7D9498] truncate">
                                    @{account.username} · {account.goal}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-[11px] font-medium text-[#7ADAB0] tabular-nums">
                                  {summary.completed}/{summary.total}
                                </div>
                                <div className="text-[9px] text-[#6F868A]">{summary.pct}%</div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSignInSubmit} className="space-y-3">
                    <div>
                      <label htmlFor="signin-username" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                        Username
                      </label>
                      <input
                        id="signin-username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. pankaj"
                        className="w-full h-[38px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12.5px] text-[#EEF4F5] placeholder-[#52686C] outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="signin-passcode" className="text-[10.5px] text-[#9EB3B6]">
                          Passcode {selectedQuickAccount && !selectedQuickAccount.passcodeHash ? '(not set)' : '(if enabled)'}
                        </label>
                      </div>
                      <input
                        id="signin-passcode"
                        type="password"
                        autoComplete="current-password"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="Optional local passcode"
                        className="w-full h-[38px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12.5px] text-[#EEF4F5] placeholder-[#52686C] outline-none transition-colors"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="px-3 py-2 rounded-[8px] bg-[#361616]/80 border border-[#D95A50]/45 text-[11px] text-[#F4B4AE]"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full h-[38px] rounded-[9px] bg-[#1F3A3D] hover:bg-[#27474B] border border-[#DFD5B7]/50 text-[12.5px] font-medium text-[#F4ECE0] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {busy ? 'Signing in…' : 'Sign In'}
                    </button>
                  </form>

                  <div className="relative flex items-center py-0.5">
                    <div className="flex-grow border-t border-white/[0.08]" />
                    <span className="px-2.5 text-[9.5px] uppercase tracking-[0.12em] text-[#667D81]">or</span>
                    <div className="flex-grow border-t border-white/[0.08]" />
                  </div>

                  <button
                    type="button"
                    onClick={onContinueGuest}
                    className="explore-btn w-full h-[36px] rounded-[9px] text-[12px] text-[#D7E4E6] hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Continue as Guest</span>
                    {hasGuestProgress && (
                      <span className="text-[10px] text-[#7ADAB0] tabular-nums">
                        ({guestSummary.completed} saved)
                      </span>
                    )}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="signup-name" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                        Full Name *
                      </label>
                      <input
                        id="signup-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Pankaj Singh"
                        className="w-full h-[36px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] placeholder-[#52686C] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="signup-username" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                        Username *
                      </label>
                      <input
                        id="signup-username"
                        type="text"
                        autoComplete="username"
                        value={signupUsername}
                        onChange={(e) => setSignupUsername(e.target.value)}
                        placeholder="pankaj.dsa"
                        className="w-full h-[36px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] placeholder-[#52686C] outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="signup-email" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                        Email (optional)
                      </label>
                      <input
                        id="signup-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-[36px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] placeholder-[#52686C] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="signup-goal" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                        Focus Goal
                      </label>
                      <select
                        id="signup-goal"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        className="w-full h-[36px] px-2.5 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] outline-none cursor-pointer"
                      >
                        {FOCUS_GOALS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-0.5">
                    <div>
                      <div className="text-[10.5px] text-[#9EB3B6] mb-1.5">Avatar Accent</div>
                      <div className="flex items-center gap-1.5">
                        {AVATAR_PALETTES.map((pal) => (
                          <button
                            key={pal.id}
                            type="button"
                            title={pal.label}
                            aria-label={`Select ${pal.label} avatar accent`}
                            onClick={() => setAvatarColor(pal.id)}
                            className={[
                              'w-6 h-6 rounded-full border transition-transform cursor-pointer',
                              avatarColor === pal.id ? 'scale-110 ring-1 ring-[#E2D1B2]/70' : 'opacity-75 hover:opacity-100',
                            ].join(' ')}
                            style={{ background: pal.bg, borderColor: pal.border }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex-1 max-w-[200px]">
                      <label htmlFor="signup-passcode" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                        Optional Passcode
                      </label>
                      <input
                        id="signup-passcode"
                        type="password"
                        autoComplete="new-password"
                        value={signupPasscode}
                        onChange={(e) => setSignupPasscode(e.target.value)}
                        placeholder="4+ chars (optional)"
                        className="w-full h-[34px] px-2.5 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[11.5px] text-[#EEF4F5] placeholder-[#52686C] outline-none"
                      />
                    </div>
                  </div>

                  {hasGuestProgress && (
                    <label className="flex items-center gap-2 px-3 py-2 rounded-[9px] bg-[#0B171A]/90 border border-[#53B888]/30 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={importGuest}
                        onChange={(e) => setImportGuest(e.target.checked)}
                        className="accent-[#53B888] cursor-pointer"
                      />
                      <span className="text-[10.5px] text-[#C8DDD6]">
                        Import current guest progress ({guestSummary.completed} solved, {guestSummary.inProgress} in progress)
                      </span>
                    </label>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="px-3 py-2 rounded-[8px] bg-[#361616]/80 border border-[#D95A50]/45 text-[11px] text-[#F4B4AE]"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-[38px] rounded-[9px] bg-[#1F3A3D] hover:bg-[#27474B] border border-[#DFD5B7]/50 text-[12.5px] font-medium text-[#F4ECE0] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {busy ? 'Creating profile…' : 'Create Profile & Enter'}
                  </button>

                  <button
                    type="button"
                    onClick={onContinueGuest}
                    className="w-full py-1.5 text-[11px] text-[#8EA4A8] hover:text-[#DFD5B7] transition-colors cursor-pointer"
                  >
                    Skip for now — Continue as Guest
                  </button>
                </form>
              )}

              <p className="mt-4 pt-3 border-t border-white/[0.07] text-[9.5px] leading-relaxed text-[#6E8488] text-center">
                Stored locally in this browser only — no server or cloud sync. Clear browser data resets local profiles.
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom-left Credit + Live Site Analytics (flows cleanly under card on phones) */}
      <div className="relative lg:fixed lg:bottom-[10px] lg:left-5 z-20 mt-4 lg:mt-0 pb-4 lg:pb-0 px-4 lg:px-0 safe-bottom flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-1 text-[9px] tracking-[0.03em] text-[#66797D]/75 select-none">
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
    </div>
  )
}
