import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'

import { signInUrl } from '../api/client'
import { useMe, useSaved, useSavedActions } from '../lib/saved'
import { StatusPicker } from './StatusPicker'
import { btnSecondary, panel, textLink } from './ui'

/** On the issue page: save it to My issues, then mark how far you've got. */
export const TrackIssue = ({ issueId }: { issueId: number }) => {
  const me = useMe()
  const saved = useSaved()
  const { setStatus, remove } = useSavedActions()
  const location = useLocation()

  const frame = (body: ReactNode) => (
    <section aria-labelledby="track" className={`${panel} p-4`}>
      <h2 id="track" className="text-sm font-medium text-ink">
        Track this issue
      </h2>
      {body}
    </section>
  )

  if (me.isPending || (me.data && saved.isPending)) return <div className="skeleton h-20 rounded-xl" aria-hidden="true" />
  if (!me.data) {
    return frame(
      <p className="mt-1 text-sm leading-relaxed text-muted">
        <a href={signInUrl(location.pathname)} className={textLink}>
          Sign in
        </a>{' '}
        to save this issue and track your progress.
      </p>,
    )
  }

  const entry = saved.data?.find((s) => s.issue.id === issueId)
  const busy = setStatus.isPending || remove.isPending
  const error = setStatus.error ?? remove.error ?? saved.error

  return frame(
    <>
      {entry ? (
        <>
          <p className="mt-1 mb-3 text-sm text-muted">
            Saved in{' '}
            <Link to="/my-issues" className={textLink}>
              My issues
            </Link>
            . Mark it as you go.
          </p>
          <StatusPicker
            name={`status-${issueId}`}
            value={entry.status}
            onChange={(status) => setStatus.mutate({ issueId, status })}
            disabled={busy}
          />
          <button
            type="button"
            onClick={() => remove.mutate(issueId)}
            disabled={busy}
            className="mt-3 text-xs text-muted transition-colors hover:text-hard disabled:opacity-50"
          >
            Remove
          </button>
        </>
      ) : (
        <>
          <p className="mt-1 mb-3 text-sm leading-relaxed text-muted">
            Keep it in My issues and mark your progress: working on it, PR opened, merged.
          </p>
          <button
            type="button"
            onClick={() => setStatus.mutate({ issueId, status: 'saved' })}
            disabled={busy}
            className={`${btnSecondary} w-full`}
          >
            {setStatus.isPending ? 'Saving…' : 'Save to My issues'}
          </button>
        </>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-hard">
          {error.message}
        </p>
      )}
    </>,
  )
}
