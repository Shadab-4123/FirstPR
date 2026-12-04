import { useState } from 'react'

/** The repo owner's GitHub avatar, or their initial on a tinted tile if it can't load. */
export const RepoAvatar = ({ fullName, className = 'size-9' }: { fullName: string; className?: string }) => {
  const owner = fullName.split('/')[0] ?? ''
  const [failed, setFailed] = useState(false)
  if (failed || !owner) {
    return (
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-lg bg-brand-soft text-xs font-semibold text-brand uppercase ${className}`}
      >
        {owner[0] ?? '?'}
      </span>
    )
  }
  return (
    <img
      src={`https://avatars.githubusercontent.com/${encodeURIComponent(owner)}?s=80`}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-lg bg-well object-cover ring-1 ring-rule ${className}`}
    />
  )
}

/** Health 0–100 as a ring that draws itself: green when healthy, amber middling, rose poor. */
export const HealthRing = ({ score, size = 36, stroke = 4, showNumber = true }: { score: number; size?: number; stroke?: number; showNumber?: boolean }) => {
  const r = (size - stroke) / 2
  const length = 2 * Math.PI * r
  const tone = score >= 70 ? 'text-easy-dot' : score >= 40 ? 'text-medium-dot' : 'text-hard-dot'
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-well" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="currentColor"
          className={`${tone} animate-[draw_1s_var(--ease-out)_both]`}
          strokeDasharray={length}
          strokeDashoffset={length * (1 - score / 100)}
          style={{ ['--ring-length' as string]: length }}
        />
      </svg>
      {showNumber && (
        <span className="absolute text-[0.68rem] font-bold text-ink tabular-nums" style={{ fontSize: size * 0.3 }}>
          {score}
        </span>
      )}
    </span>
  )
}
