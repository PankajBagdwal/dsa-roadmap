import { useEffect, useState } from 'react'
import { formatAuthErrorMessage, upsertCloudProfile } from '../lib/supabase'
import { formatCompactCount } from '../utils/siteStats'
import {
  AVATAR_PALETTES,
  FOCUS_GOALS,
  formatShortDate,
  getAvatarPalette,
  getInitials,
} from '../utils/userAuth'

export function AccountModal({
  activeAccount,
  isGuest,
  syncStatus = 'idle',
  globalStats,
  siteStats,
  onClose,
  onProfileUpdated,
  onOpenAuthPage,
  onExportJSON,
  onSignOut,
  onDeleteCloudData,
  onNotice,
}) {
  const [name, setName] = useState(activeAccount?.name || '')
  const [goal, setGoal] = useState(activeAccount?.goal || FOCUS_GOALS[0])
  const [avatarColor, setAvatarColor] = useState(activeAccount?.avatarColor || 'teal')
  const [imgFailed, setImgFailed] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const palette = getAvatarPalette(isGuest ? 'slate' : avatarColor)

  const handleSave = async (e) => {
    e.preventDefault()
    if (!activeAccount?.isCloud) return
    const cleanName = name.trim()
    if (cleanName.length < 2) {
      setError('Display name must be at least 2 characters.')
      return
    }
    setError('')
    setSaving(true)
    const { data, error: err } = await upsertCloudProfile(activeAccount.id, {
      display_name: cleanName,
      goal,
      avatar_color: avatarColor,
    })
    setSaving(false)
    if (err) {
      setError(formatAuthErrorMessage(err))
      return
    }
    onProfileUpdated?.({
      ...activeAccount,
      name: data?.display_name || cleanName,
      goal: data?.goal || goal,
      avatarColor: data?.avatar_color || avatarColor,
    })
    onNotice?.('Profile saved to cloud')
  }

  const syncLabel =
    syncStatus === 'syncing'
      ? 'Syncing…'
      : syncStatus === 'synced'
        ? 'Synced'
        : syncStatus === 'error'
          ? 'Sync error'
          : 'Cloud ready'

  const syncDotCls =
    syncStatus === 'syncing'
      ? 'bg-[#4BC2BD] animate-pulse'
      : syncStatus === 'error'
        ? 'bg-[#E5736B]'
        : 'bg-[#53B888]'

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
        className="right-panel-surface w-full max-w-[660px] max-h-[90dvh] sm:max-h-[86vh] rounded-[16px] sm:rounded-[18px] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[16px] font-medium text-[#EEF4F5]">User Account</h2>
            <p className="text-[11px] text-[#8DA2A6] mt-0.5 flex items-center gap-1.5">
              {isGuest ? (
                <span>Guest session · Stored locally on this browser</span>
              ) : (
                <>
                  <span className={`w-[5px] h-[5px] rounded-full ${syncDotCls}`} />
                  <span>Supabase Cloud Account · {syncLabel}</span>
                </>
              )}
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
              {activeAccount?.avatarUrl && !imgFailed && !isGuest ? (
                <img
                  src={activeAccount.avatarUrl}
                  alt={activeAccount.name}
                  onError={() => setImgFailed(true)}
                  className="w-12 h-12 rounded-full border border-white/[0.18] object-cover shrink-0"
                />
              ) : (
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-[15px] font-semibold border shrink-0"
                  style={{ background: palette.bg, borderColor: palette.border, color: palette.text }}
                >
                  {isGuest ? 'G' : getInitials(activeAccount?.name)}
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[15px] font-medium text-[#F0F5F6] truncate">
                    {isGuest ? 'Guest Session' : activeAccount?.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] uppercase tracking-[0.05em] border border-[#5CB7B2]/35 bg-[#122D31]/70 text-[#9AD6D2]">
                    {isGuest ? 'Local Guest' : activeAccount?.provider || 'email'}
                  </span>
                </div>
                <div className="text-[11px] text-[#869EA2] mt-0.5 truncate">
                  {isGuest
                    ? 'Sign in with GitHub or Email to sync progress across phone & laptop.'
                    : `${activeAccount?.email || `@${activeAccount?.username}`} · Joined ${formatShortDate(activeAccount?.createdAt)}`}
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

          {/* Cloud Profile Settings */}
          {!isGuest && activeAccount?.isCloud && (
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
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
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
                  onClick={onDeleteCloudData}
                  className="h-[32px] px-3 rounded-[8px] border border-[#D95A50]/35 bg-[#2A1313]/65 hover:bg-[#3A1919]/85 text-[11px] text-[#F0A49E] cursor-pointer"
                >
                  Delete Cloud Data
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="h-[32px] px-3.5 rounded-[8px] border border-[#DFD5B7]/38 bg-[#18272A] hover:bg-[#22363A] text-[11px] font-medium text-[#F1E6CE] cursor-pointer"
            >
              {isGuest ? 'Exit Guest to Login' : 'Sign Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
