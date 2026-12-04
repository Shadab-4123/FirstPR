import type { ReactNode } from 'react'

import { btnPrimary } from './ui'

/** Rows shaped like the results, sweeping softly while they load. */
export const ResultsSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <ul aria-hidden="true">
    {Array.from({ length: rows }, (_, i) => (
      <li key={i} className="space-y-3 border-b border-rule py-6 last:border-b-0" style={{ opacity: 1 - i * 0.15 }}>
        <div className="skeleton h-3 w-56" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
      </li>
    ))}
  </ul>
)

/** A calm, centred message for "nothing here" and "something broke", with one action. */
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
  <div
    role={alert ? 'alert' : undefined}
    className="animate-enter rounded-xl border border-dashed border-rule-strong px-6 py-14 text-center sm:px-10"
  >
    <p className="text-base font-medium text-ink">{title}</p>
    {children && <div className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">{children}</div>}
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
