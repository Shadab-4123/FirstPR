import type { ReactNode } from 'react'

import { AlertIcon, SearchIcon } from './icons'
import { btnPrimary, card, iconTile, TILE } from './ui'

/** Cards shaped like the results, sweeping softly while they load. */
export const ResultsSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <ul aria-hidden="true" className="space-y-3">
    {Array.from({ length: rows }, (_, i) => (
      <li key={i} className={`${card} p-5`} style={{ opacity: 1 - i * 0.18 }}>
        <div className="space-y-3">
          <div className="skeleton h-3 w-56" />
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-3 w-1/2" />
          <div className="flex gap-2 pt-1">
            <div className="skeleton h-5 w-16 rounded-full" />
            <div className="skeleton h-5 w-24 rounded-full" />
          </div>
        </div>
      </li>
    ))}
  </ul>
)

/** A friendly card for "nothing here" and "something broke", with an icon and one action. */
export const Notice = ({
  title,
  children,
  action,
  alert = false,
}: {
  title: string
  children?: ReactNode
  action?: ReactNode
  alert?: boolean
}) => (
  <div role={alert ? 'alert' : undefined} className={`${card} animate-enter px-5 py-12 text-center sm:px-10`}>
    <span className={`${iconTile} mx-auto size-11 rounded-full ${alert ? TILE.rose : TILE.brand}`}>
      {alert ? <AlertIcon className="size-5" /> : <SearchIcon className="size-5" />}
    </span>
    <p className="mt-4 text-lg font-semibold text-ink">{title}</p>
    {children && <div className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{children}</div>}
    {action && <div className="mt-6">{action}</div>}
  </div>
)

export const EmptyState = ({ onReset }: { onReset: () => void }) => (
  <Notice
    title="No open issues match all of that."
    action={
      <button type="button" onClick={onReset} className={btnPrimary}>
        Clear filters
      </button>
    }
  >
    Try a different language, any size, or fewer stars. Each one widens the search.
  </Notice>
)

export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <Notice
    alert
    title="Issues couldn't be loaded."
    action={
      <button type="button" onClick={onRetry} className={btnPrimary}>
        Try again
      </button>
    }
  >
    {message} Check that the API is running, then try again.
  </Notice>
)
