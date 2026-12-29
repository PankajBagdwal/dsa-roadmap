import { useEffect, useMemo, useState } from 'react'
import { formatCompactCount } from '../utils/siteStats'
import {
  AVATAR_PALETTES,
  FOCUS_GOALS,
  formatShortDate,
  getAvatarPalette,
  getInitials,
  getProgressSummaryForAccount,
  updateLocalAccount,
} from '../utils/userAuth'

export function AccountModal({
  activeAccount,
  isGuest,
  accounts,
  globalStats,
  siteStats,
  onClose,
  onAccountUpdated,
  onOpenAuthPage,
  onSwitchAccount,
  onExportJSON,
  onSignOut,
  onDeleteAccount,
  onNotice,
}) {
  const [name, setName] = useState(activeAccount?.name || '')
  const [email, setEmail] = useState(activeAccount?.email || '')
  const [goal, setGoal] = useState(activeAccount?.goal || FOCUS_GOALS[0])
  const [avatarColor, setAvatarColor] = useState(activeAccount?.avatarColor || 'teal')
  const [newPasscode, setNewPasscode] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const palette = getAvatarPalette(isGuest ? 'slate' : activeAccount?.avatarColor)
  const otherAccounts = useMemo(
    () =>
      accounts
        .filter((a) => isGuest || a.id !== activeAccount?.id)
        .map((a) => ({ account: a, summary: getProgressSummaryForAccount(a.id) })),
    [accounts, activeAccount, isGuest]
  )

  const handleSave = async (e) => {
    e.preventDefault()
    if (!activeAccount) return
    setError('')
    setSaving(true)
    const res = await updateLocalAccount(activeAccount.id, {
      name,
      email,
      goal,
      avatarColor,
      newPasscode: newPasscode || undefined,
    })
    setSaving(false)
    if (res.error) {
      setError(res.error)
      return
    }
    setNewPasscode('')
    onAccountUpdated(res)
    onNotice?.('Profile updated')
  }

  const handleRemovePasscode = async () => {
    if (!activeAccount) return
    setSaving(true)
    const res = await updateLocalAccount(activeAccount.id, { removePasscode: true })
    setSaving(false)
    if (res.error) {
      setError(res.error)
      return
    }
    onAccountUpdated(res)
    onNotice?.('Passcode lock removed')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[4px] p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="User Account & Profile"
        className="right-panel-surface w-full max-w-[680px] max-h-[90dvh] sm:max-h-[86vh] rounded-[16px] sm:rounded-[18px] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[16px] font-medium text-[#EEF4F5]">User Account</h2>
            <p className="text-[11px] text-[#8DA2A6] mt-0.5">
              Local browser profile · Saved strictly on this device
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-8 h-8 rounded-[8px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-[#B7C7C9] hover:text-white flex items-center justify-center cursor-pointer transition-colors text-[18px] leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 sm:space-y-5 no-scrollbar mobile-scroll">
          {/* Hero Card */}
          <div className="ri-inset-surface rounded-[14px] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-[15px] font-semibold border shrink-0"
                style={{ background: palette.bg, borderColor: palette.border, color: palette.text }}
              >
                {isGuest ? 'G' : getInitials(activeAccount?.name)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[15px] font-medium text-[#F0F5F6] truncate">
                    {isGuest ? 'Guest Session' : activeAccount?.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] uppercase tracking-[0.05em] border border-[#5CB7B2]/35 bg-[#122D31]/70 text-[#9AD6D2]">
                    {isGuest ? 'Guest' : activeAccount?.goal}
                  </span>
                </div>
                <div className="text-[11px] text-[#869EA2] mt-0.5 truncate">
                  {isGuest
                    ? 'Temporary guest workspace — create a profile to organize multiple learners.'
                    : `@${activeAccount?.username}${activeAccount?.email ? ` · ${activeAccount.email}` : ''} · Joined ${formatShortDate(activeAccount?.createdAt)}`}
                </div>
              </div>
            </div>

            {isGuest && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenAuthPage('signup')
                  }}
                  className="h-[32px] px-3 rounded-[8px] bg-[#1F3A3D] hover:bg-[#27474B] border border-[#DFD5B7]/45 text-[11px] font-medium text-[#F4ECE0] cursor-pointer transition-colors"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onOpenAuthPage('signin')
                  }}
                  className="h-[32px] px-3 rounded-[8px] border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-[#D7E4E6] cursor-pointer transition-colors"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>

          {/* Stats Snapshot */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Solved', value: globalStats.completed, accent: '#6CD19B' },
                { label: 'In Progress', value: globalStats.inProgress, accent: '#5CB7B2' },
                { label: 'Completion', value: `${globalStats.pct}%`, accent: '#E2D1B2' },
                { label: 'Remaining', value: globalStats.remaining, accent: '#DCE7E8' },
              ].map((stat) => (
                <div key={stat.label} className="metric-card-surface rounded-[11px] px-3.5 py-2.5">
                  <div className="text-[10px] text-[#7D9498] uppercase tracking-[0.05em]">
                    {stat.label}
                  </div>
                  <div
                    className="text-[20px] font-light mt-0.5 tabular-nums"
                    style={{ color: stat.accent }}
                  >
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="h-[5px] rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#5CB7B2] to-[#53B888] transition-all duration-500"
                style={{ width: `${globalStats.pct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#7D9498] pt-0.5 tabular-nums">
              <span>Live site traffic</span>
              <span>
                {formatCompactCount(siteStats.views)} views · {formatCompactCount(siteStats.visitors)} users · {formatCompactCount(siteStats.engaged)} engaged
              </span>
            </div>
          </div>

          {/* Edit Profile (for named accounts) */}
          {!isGuest && activeAccount && (
            <form onSubmit={handleSave} className="ri-inset-surface rounded-[14px] p-4 space-y-3">
              <div className="text-[11.5px] font-medium text-[#E5EFF0]">Profile Settings</div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="acc-name" className="block text-[10px] text-[#8DA3A7] mb-1">
                    Display Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-[34px] px-3 rounded-[8px] bg-[#071013] border border-white/[0.1] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="acc-email" className="block text-[10px] text-[#8DA3A7] mb-1">
                    Email (optional)
                  </label>
                  <input
                    id="acc-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-[34px] px-3 rounded-[8px] bg-[#071013] border border-white/[0.1] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] placeholder-[#52686C] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                <div>
                  <label htmlFor="acc-goal" className="block text-[10px] text-[#8DA3A7] mb-1">
                    Focus Goal
                  </label>
                  <select
                    id="acc-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="w-full h-[34px] px-2.5 rounded-[8px] bg-[#071013] border border-white/[0.1] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] outline-none cursor-pointer"
                  >
                    {FOCUS_GOALS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="text-[10px] text-[#8DA3A7] mb-1.5">Avatar Accent</div>
                  <div className="flex items-center gap-2 h-[34px]">
                    {AVATAR_PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        title={pal.label}
                        aria-label={`Set ${pal.label} avatar accent`}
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
              </div>

              <div className="flex flex-wrap items-end gap-2.5 pt-1">
                <div className="flex-1 min-w-[200px]">
                  <label htmlFor="acc-pass" className="block text-[10px] text-[#8DA3A7] mb-1">
                    {activeAccount.passcodeHash ? 'Change Passcode (optional)' : 'Add Passcode Lock (optional)'}
                  </label>
                  <input
                    id="acc-pass"
                    type="password"
                    autoComplete="new-password"
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    placeholder="4+ characters"
                    className="w-full h-[34px] px-3 rounded-[8px] bg-[#071013] border border-white/[0.1] focus:border-[#6DB4B2]/70 text-[12px] text-[#EEF4F5] placeholder-[#52686C] outline-none"
                  />
                </div>
                {activeAccount.passcodeHash && (
                  <button
                    type="button"
                    onClick={handleRemovePasscode}
                    disabled={saving}
                    className="h-[34px] px-3 rounded-[8px] border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-[#D7E4E6] cursor-pointer"
                  >
                    Remove Lock
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="h-[34px] px-4 rounded-[8px] bg-[#1F3A3D] hover:bg-[#27474B] border border-[#DFD5B7]/45 text-[11.5px] font-medium text-[#F4ECE0] cursor-pointer transition-colors disabled:opacity-60"
                >
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="px-3 py-2 rounded-[8px] bg-[#361616]/80 border border-[#D95A50]/45 text-[11px] text-[#F4B4AE]"
                >
                  {error}
                </div>
              )}
            </form>
          )}

          {/* Switch Account Section */}
          {otherAccounts.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10.5px] uppercase tracking-[0.07em] text-[#7D9498]">
                Switch local account
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {otherAccounts.map(({ account, summary }) => {
                  const pal = getAvatarPalette(account.avatarColor)
                  return (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => {
                        onClose()
                        onSwitchAccount(account)
                      }}
                      className="px-3 py-2 rounded-[10px] bg-[#081215]/80 border border-white/[0.08] hover:border-[#6EA4A8]/45 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold border shrink-0"
                          style={{ background: pal.bg, borderColor: pal.border, color: pal.text }}
                        >
                          {getInitials(account.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-medium text-[#EBF2F3] truncate">
                            {account.name}
                          </div>
                          <div className="text-[9.5px] text-[#7D9498] truncate">
                            @{account.username}
                            {account.passcodeHash ? ' · locked' : ''}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10.5px] text-[#7ADAB0] tabular-nums shrink-0">
                        {summary.completed}/{summary.total}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Actions Row */}
          <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExportJSON}
                className="h-[32px] px-3 rounded-[8px] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-[#D2E0E2] cursor-pointer"
              >
                Export Progress JSON
              </button>
              {!isGuest && (
                <button
                  type="button"
                  onClick={onDeleteAccount}
                  className="h-[32px] px-3 rounded-[8px] border border-[#D95A50]/35 bg-[#2A1313]/65 hover:bg-[#3A1919]/85 text-[11px] text-[#F0A49E] cursor-pointer"
                >
                  Delete Account
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="h-[32px] px-3.5 rounded-[8px] border border-[#DFD5B7]/38 bg-[#18272A] hover:bg-[#22363A] text-[11px] font-medium text-[#F1E6CE] cursor-pointer"
            >
              {isGuest ? 'Exit Guest to Login' : activeAccount?.passcodeHash ? 'Lock & Sign Out' : 'Sign Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
