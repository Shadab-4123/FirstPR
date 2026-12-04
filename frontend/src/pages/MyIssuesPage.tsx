import { Link } from 'react-router'

import { signInUrl, type SavedIssue, type SavedStatus } from '../api/client'
import { AlertIcon, ExternalIcon } from '../components/icons'
import { Notice } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { btnPrimary, pageTitle } from '../components/ui'
import { compactNumber, timeAgo } from '../lib/format'
import { STATUSES, useMe, useSaved, useSavedActions } from '../lib/saved'

/** Your saved issues, grouped by how far you've got. */
export const MyIssuesPage = () => {
  const me = useMe()
  const saved = useSaved()

  return (
    <PageLayout>
      <h1 className={pageTitle}>My issues</h1>
      {me.isPending || (me.data && saved.isPending) ? (
        <ListSkeleton />
      ) : !me.data ? (
        <SignedOut />
      ) : saved.isError ? (
        <div className="mt-10">
          <Notice
            alert
            title="Your issues couldn't be loaded."
            action={
              <button type="button" onClick={() => saved.refetch()} className={btnPrimary}>
                Try again
              </button>
            }
          >
            {saved.error.message}
          </Notice>
        </div>
      ) : !saved.data?.length ? (
        <Empty />
      ) : (
        <Groups items={saved.data} />
      )}
    </PageLayout>
  )
}

/** A dot per column, in journey order: grey, then ink, amber while waiting, green once merged. */
const COLUMN_DOT: Record<SavedStatus, string> = {
  saved: 'bg-faint',
  working: 'bg-ink',
  pr_opened: 'bg-medium-dot',
  merged: 'bg-open-dot',
}

const Groups = ({ items }: { items: SavedIssue[] }) => {
  const groups = STATUSES.map((status) => ({ ...status, items: items.filter((i) => i.status === status.value) }))
  return (
    <>
      <p className="mt-3 text-[15px] text-muted">
        {groups
          .filter((g) => g.items.length > 0)
          .map((g) => `${g.items.length} ${g.counted}`)
          .join(' · ')}
      </p>
      <div className="mt-10 grid items-start gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((group, i) => (
          <section
            key={group.value}
            aria-labelledby={`group-${group.value}`}
            className="animate-enter"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <h2 id={`group-${group.value}`} className="flex items-center gap-2 text-sm font-medium text-ink">
              {group.label}
              <span aria-hidden="true" className={`order-first size-2 rounded-full ${COLUMN_DOT[group.value]}`} />
              <span className="text-muted tabular-nums">
                <span className="sr-only">(</span>
                {group.items.length}
                <span className="sr-only">)</span>
              </span>
            </h2>
            <p className="mt-0.5 pb-4 text-xs text-muted">{group.hint}</p>
            {group.items.length === 0 ? (
              <p className="rounded-xl border border-dashed border-rule-strong px-3 py-8 text-center text-xs text-muted">
                Nothing here yet
              </p>
            ) : (
              <ul className="space-y-2.5">
                {group.items.map((item) => (
                  <SavedRow key={item.issue.id} item={item} />
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  )
}

const SavedRow = ({ item }: { item: SavedIssue }) => {
  const { issue } = item
  const { setStatus, remove } = useSavedActions()
  const busy = setStatus.isPending || remove.isPending
  const note = statusNote(item)
  const error = setStatus.error ?? remove.error
  const merged = item.status === 'merged'

  return (
    <li
      className={`rounded-xl border bg-surface p-4 transition-colors hover:border-rule-strong ${
        merged ? 'border-open/30' : 'border-rule'
      }`}
    >
      <p className="truncate text-xs font-medium text-body" title={issue.repo.full_name}>
        {issue.repo.full_name}
      </p>
      <p className="mt-0.5 text-xs text-muted">
        ★ {compactNumber(issue.repo.stars)}
        {issue.repo.language && ` · ${issue.repo.language}`} · updated {timeAgo(item.updated_at)}
      </p>
      <h3 className="mt-2 text-[15px] leading-snug font-medium text-pretty text-ink">
        <Link to={`/issues/${issue.id}`} className="hover:underline">
          {issue.title}
        </Link>{' '}
        <span className="font-normal text-muted">#{issue.number}</span>
      </h3>
      {note && (
        <p className="mt-3 flex gap-1.5 rounded-lg bg-warn-soft px-2.5 py-2 text-xs text-medium">
          <AlertIcon className="mt-px size-3.5" />
          <span>{note}</span>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs text-hard">
          {error.message}
        </p>
      )}
      <label className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
        Move to
        <span className="sr-only"> (progress on {issue.title})</span>
        <select
          value={item.status}
          disabled={busy}
          onChange={(e) => setStatus.mutate({ issueId: issue.id, status: e.target.value as SavedStatus })}
          className="h-7 cursor-pointer rounded-md border border-control/70 bg-surface px-1.5 text-xs font-medium text-ink transition-colors hover:border-control disabled:opacity-60"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-3 flex items-center justify-between border-t border-rule pt-3 text-xs">
        <a href={issue.html_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted transition-colors hover:text-ink">
          <ExternalIcon className="size-3.5" />
          GitHub
        </a>
        <button
          type="button"
          onClick={() => remove.mutate(issue.id)}
          disabled={busy}
          className="text-muted transition-colors hover:text-hard disabled:opacity-50"
        >
          Remove
        </button>
      </div>
    </li>
  )
}

/** What changed on GitHub that you may want to act on. */
const statusNote = ({ status, issue_state, issue }: SavedIssue): string | null => {
  const closed = issue_state !== 'open'
  if (closed && status === 'pr_opened') return 'Closed on GitHub. If your PR was merged, mark it Merged.'
  if (closed && status !== 'merged') return 'Closed on GitHub.'
  if (status === 'saved' && !issue.is_available) return 'Someone else may have picked this up.'
  return null
}

const SignedOut = () => (
  <div className="mt-10">
    <Notice
      title="Sign in to keep track of your issues"
      action={
        <a href={signInUrl('/my-issues')} className={btnPrimary}>
          Sign in with GitHub
        </a>
      }
    >
      Save issues and track each one from first look to merged pull request.
    </Notice>
  </div>
)

const Empty = () => (
  <div className="mt-10">
    <Notice
      title="Nothing saved yet."
      action={
        <Link to="/explore" className={btnPrimary}>
          Find an issue
        </Link>
      }
    >
      Open any issue and press <strong>Save to My issues</strong>. Then mark it as you go: working on it, PR opened,
      merged.
    </Notice>
  </div>
)

const ListSkeleton = () => (
  <div aria-hidden="true" className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="skeleton h-44 rounded-xl" />
    ))}
  </div>
)
