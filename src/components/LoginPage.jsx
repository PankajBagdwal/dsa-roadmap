import { useEffect, useMemo, useState } from 'react'
import {
  formatAuthErrorMessage,
  isSupabaseConfigured,
  sendPasswordResetEmail,
  signInWithEmailPassword,
  signInWithOAuthProvider,
  signUpWithEmailPassword,
} from '../lib/supabase'
import { formatCompactCount } from '../utils/siteStats'
import { FOCUS_GOALS, getProgressSummaryForAccount } from '../utils/userAuth'
import { BrandLogoIcon } from './Icons'
import { JarvisCore } from './JarvisCore'

function GitHubMark({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  )
}

export function LoginPage({
  siteStats,
  theme = 'teal',
  initialTab = 'signin',
  onAuthSuccess,
  onContinueGuest,
}) {
  const [tab, setTab] = useState(initialTab) // 'signin' | 'signup'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [goal, setGoal] = useState(FOCUS_GOALS[0])
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [oauthBusy, setOauthBusy] = useState(false)

  const guestSummary = useMemo(() => getProgressSummaryForAccount('guest'), [])
  const hasGuestProgress = guestSummary.completed > 0 || guestSummary.inProgress > 0

  useEffect(() => {
    setTab(initialTab)
    setError('')
    setInfo('')
  }, [initialTab])

  const handleGitHubSignIn = async () => {
    setError('')
    setInfo('')
    setOauthBusy(true)
    const { error: err } = await signInWithOAuthProvider('github')
    if (err) {
      setOauthBusy(false)
      setError(formatAuthErrorMessage(err, 'GitHub'))
    }
  }

  const handleEmailSignIn = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!email.trim() || !password) {
      setError('Enter both your email and password.')
      return
    }
    setBusy(true)
    const { data, error: err } = await signInWithEmailPassword({ email, password })
    setBusy(false)
    if (err) {
      setError(formatAuthErrorMessage(err))
      return
    }
    if (data?.session) {
      onAuthSuccess?.(data.session)
    }
  }

  const handleEmailSignUp = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (fullName.trim().length < 2) {
      setError('Enter your full name (at least 2 characters).')
      return
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setBusy(true)
    const { data, error: err } = await signUpWithEmailPassword({
      email,
      password,
      fullName,
      goal,
    })
    setBusy(false)
    if (err) {
      setError(formatAuthErrorMessage(err))
      return
    }
    if (data?.session) {
      onAuthSuccess?.(data.session)
      return
    }
    setInfo(
      'Account created! Check your email inbox to confirm your address, then come back to sign in.'
    )
    setPassword('')
    setTab('signin')
  }

  const handleForgotPassword = async () => {
    setError('')
    setInfo('')
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter your email address above first, then click "Forgot password?".')
      return
    }
    setBusy(true)
    const { error: err } = await sendPasswordResetEmail(email)
    setBusy(false)
    if (err) {
      setError(formatAuthErrorMessage(err))
      return
    }
    setInfo('Password reset link sent — check your email inbox.')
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
          {/* Compact Mobile Orb Header */}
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
              Sign in to sync your 235-problem DSA progress across phone & laptop.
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
              Your personal DSA workspace, synced everywhere.
            </h1>
            <p className="mt-2 text-[12.5px] text-[#8CA2A6] max-w-[380px] leading-relaxed">
              Sign in with GitHub or Email to keep your 235-problem progress, completion history, and study pace backed up in Supabase across every device.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2 text-[10.5px] text-[#A9BDC0]">
              <span className="px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.08]">
                18 Topics · 235 Questions
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.08]">
                Phone ↔ Laptop Sync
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
                    {tab === 'signin' ? 'Sign in to DSA Roadmap' : 'Create your account'}
                  </h2>
                  <p className="text-[11px] text-[#83999D] mt-0.5">
                    {tab === 'signin'
                      ? 'Continue with GitHub or your email account.'
                      : 'Back up and sync your roadmap across devices.'}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[9px] tracking-[0.05em] uppercase border border-[#53B888]/40 bg-[#122D25]/70 text-[#86DFB2] shrink-0 mt-0.5">
                  {isSupabaseConfigured ? 'Cloud Sync' : 'Guest Only'}
                </span>
              </div>

              {/* Primary Real OAuth Button: GitHub */}
              {isSupabaseConfigured && (
                <>
                  <button
                    type="button"
                    disabled={oauthBusy || busy}
                    onClick={handleGitHubSignIn}
                    className="w-full h-[40px] rounded-[10px] bg-[#142226] hover:bg-[#1B2F34] border border-white/[0.16] hover:border-[#DFD5B7]/50 text-[12.5px] font-medium text-[#F0F5F6] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <GitHubMark className="w-[16px] h-[16px]" />
                    <span>{oauthBusy ? 'Redirecting to GitHub…' : 'Continue with GitHub'}</span>
                  </button>

                  <div className="relative flex items-center my-3.5">
                    <div className="flex-grow border-t border-white/[0.08]" />
                    <span className="px-2.5 text-[9.5px] uppercase tracking-[0.12em] text-[#667D81]">
                      or with email
                    </span>
                    <div className="flex-grow border-t border-white/[0.08]" />
                  </div>
                </>
              )}

              {/* Segmented Tabs */}
              <div className="grid grid-cols-2 p-1 rounded-[10px] bg-[#070E11]/90 border border-white/[0.08] mb-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setTab('signin')
                    setError('')
                    setInfo('')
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
                    setInfo('')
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

              {info && (
                <div
                  role="status"
                  className="mb-3 px-3 py-2 rounded-[8px] bg-[#122D25]/80 border border-[#53B888]/45 text-[11px] text-[#9BE8BE]"
                >
                  {info}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mb-3 px-3 py-2 rounded-[8px] bg-[#361616]/80 border border-[#D95A50]/45 text-[11px] text-[#F4B4AE]"
                >
                  {error}
                </div>
              )}

              {tab === 'signin' ? (
                <form onSubmit={handleEmailSignIn} className="space-y-3">
                  <div>
                    <label htmlFor="signin-email" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                      Email
                    </label>
                    <input
                      id="signin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-[38px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12.5px] text-[#EEF4F5] placeholder-[#52686C] outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="signin-password" className="text-[10.5px] text-[#9EB3B6]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[10px] text-[#7CC7C4] hover:text-[#DFD5B7] cursor-pointer transition-colors"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      id="signin-password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Your password"
                      className="w-full h-[38px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12.5px] text-[#EEF4F5] placeholder-[#52686C] outline-none transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy || oauthBusy || !isSupabaseConfigured}
                    className="w-full h-[38px] rounded-[9px] bg-[#1F3A3D] hover:bg-[#27474B] border border-[#DFD5B7]/50 text-[12.5px] font-medium text-[#F4ECE0] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {busy ? 'Signing in…' : 'Sign In with Email'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleEmailSignUp} className="space-y-3">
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

                  <div>
                    <label htmlFor="signup-email" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                      Email *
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
                    <label htmlFor="signup-password" className="block text-[10.5px] text-[#9EB3B6] mb-1">
                      Password * (6+ characters)
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      className="w-full h-[36px] px-3 rounded-[9px] bg-[#071013] border border-white/[0.11] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] placeholder-[#52686C] outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy || oauthBusy || !isSupabaseConfigured}
                    className="w-full h-[38px] rounded-[9px] bg-[#1F3A3D] hover:bg-[#27474B] border border-[#DFD5B7]/50 text-[12.5px] font-medium text-[#F4ECE0] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {busy ? 'Creating account…' : 'Create Account'}
                  </button>
                </form>
              )}

              <div className="relative flex items-center my-3">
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
                    ({guestSummary.completed} local)
                  </span>
                )}
              </button>

              <p className="mt-3.5 pt-3 border-t border-white/[0.07] text-[9.5px] leading-relaxed text-[#6E8488] text-center">
                {isSupabaseConfigured
                  ? 'Real cloud authentication powered by Supabase. Local guest progress merges automatically on first sign-in.'
                  : 'Supabase env vars missing — Guest mode saves locally on this browser.'}
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Bottom-left Credit + Live Site Analytics */}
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
