import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { signInUrl, type SavedIssue, type SavedStatus } from '../api/client'
import { AlertIcon, BookmarkIcon, ExternalIcon, HammerIcon, MergeIcon, PullRequestIcon, StarIcon } from '../components/icons'
import { Notice } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { breakAnywhere, btnPrimary, card, cardHover, iconTile, pageTitle, TILE, type Tone } from '../components/ui'
import { RepoAvatar } from '../components/Visuals'
import { compactNumber, timeAgo } from '../lib/format'
import { LanguageDot } from '../lib/languages'
import { STATUSES, useMe, useSaved, useSavedActions } from '../lib/saved'

/** Your saved issues, grouped by how far you've got. */
export const MyIssuesPage = () => {
  const me = useMe()
  const saved = useSaved()

  return (
    <PageLayout>
      <h1 className={`${pageTitle} animate-enter`}>My issues</h1>
      {me.isPending || (me.data && saved.isPending) ? (
        <ListSkeleton />
      ) : !me.data ? (
        <SignedOut />
      ) : saved.isError ? (
        <div className="mt-8">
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

/** Each column's look, in journey order, as on GitHub: green for an open PR, purple once merged. */
const COLUMN_LOOK: Record<SavedStatus, { tone: Tone; icon: ReactNode; bar: string; frame: string }> = {
  saved: { tone: 'sky', icon: <BookmarkIcon className="size-4" />, bar: 'bg-sky-dot', frame: 'bg-well/50 border-rule' },
  working: { tone: 'amber', icon: <HammerIcon className="size-4" />, bar: 'bg-medium-dot', frame: 'bg-well/50 border-rule' },
  pr_opened: { tone: 'green', icon: <PullRequestIcon className="size-4" />, bar: 'bg-easy-dot', frame: 'bg-well/50 border-rule' },
  merged: { tone: 'violet', icon: <MergeIcon className="size-4" />, bar: 'bg-violet-dot', frame: 'bg-well/50 border-rule' },
}

const Groups = ({ items }: { items: SavedIssue[] }) => {
  const groups = STATUSES.map((status) => ({ ...status, items: items.filter((i) => i.status === status.value) }))
  return (
    <>
      <p className="mt-2 text-[15px] text-muted">
        {groups
          .filter((g) => g.items.length > 0)
          .map((g) => `${g.items.length} ${g.counted}`)
          .join(' · ')}
      </p>

      {/* The whole journey in one bar: how your saved issues split across the four steps. */}
      <div className={`${card} mt-5 p-4 sm:p-5`}>
        <div className="flex h-2 gap-1 overflow-hidden rounded-full bg-well" aria-hidden="true">
          {groups.map(
            (g) =>
              g.items.length > 0 && (
                <div
                  key={g.value}
                  className={`origin-left animate-[grow_0.9s_var(--ease-out)_both] ${COLUMN_LOOK[g.value].bar}`}
                  style={{ width: `${(g.items.length / items.length) * 100}%` }}
                />
              ),
          )}
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {groups.map((g) => (
            <li key={g.value} className="flex items-center gap-3">
              <span className={`${iconTile} size-9 ${TILE[COLUMN_LOOK[g.value].tone]}`}>{COLUMN_LOOK[g.value].icon}</span>
              <span>
                <span className="block text-lg leading-none font-semibold text-ink tabular-nums">{g.items.length}</span>
                <span className="text-xs text-muted">{g.label}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {groups.map((group, i) => {
          const look = COLUMN_LOOK[group.value]
          return (
            <section
              key={group.value}
              aria-labelledby={`group-${group.value}`}
              className={`animate-enter rounded-xl border p-2.5 ${look.frame}`}
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <h2 id={`group-${group.value}`} className="flex items-center gap-2 px-1 pt-1 font-semibold text-ink">
                {group.label}
                <span className={`${iconTile} order-first size-7 ${TILE[look.tone]}`}>{look.icon}</span>
                <span className="ml-auto rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-muted tabular-nums">
                  <span className="sr-only">(</span>
                  {group.items.length}
                  <span className="sr-only">)</span>
                </span>
              </h2>
              <p className="px-1 pt-1 pb-3 text-xs text-muted">{group.hint}</p>
              {group.items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-rule-strong px-3 py-8 text-center text-xs text-muted">
                  Nothing here yet
                </p>
              ) : (
                <ul className="space-y-2">
                  {group.items.map((item) => (
                    <SavedRow key={item.issue.id} item={item} />
                  ))}
                </ul>
              )}
            </section>
          )
        })}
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

  return (
    <li className={`${card} ${cardHover} p-3.5`}>
      <div className="flex items-center gap-2.5">
        <RepoAvatar fullName={issue.repo.full_name} className="size-7 rounded-md" />
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-body" title={issue.repo.full_name}>
            {issue.repo.full_name}
          </p>
          <p className="flex items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <StarIcon className="size-3 text-medium-dot" />
              {compactNumber(issue.repo.stars)}
            </span>
            {issue.repo.language && (
              <span className="inline-flex items-center gap-1">
                <LanguageDot name={issue.repo.language} className="size-2" />
                {issue.repo.language}
              </span>
            )}
          </p>
        </div>
      </div>
      <h3 className={`mt-2.5 text-[15px] leading-snug font-semibold text-pretty text-ink ${breakAnywhere}`}>
        <Link to={`/issues/${issue.id}`} className="transition-colors hover:text-brand">
          {issue.title}
        </Link>{' '}
        <span className="font-normal text-muted">#{issue.number}</span>
      </h3>
      <p className="mt-1 text-xs text-muted">Updated {timeAgo(item.updated_at)}</p>
      {note && (
        <p className="mt-3 flex gap-1.5 rounded-lg bg-medium-soft px-2.5 py-2 text-xs font-medium text-medium">
          <AlertIcon className="mt-px size-3.5" />
          <span>{note}</span>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-xs text-hard">
          {error.message}
        </p>
      )}
      <label className="mt-3 flex items-center justify-between gap-2 text-xs font-medium text-muted">
        Move to
        <span className="sr-only"> (progress on {issue.title})</span>
        <select
          value={item.status}
          disabled={busy}
          onChange={(e) => setStatus.mutate({ issueId: issue.id, status: e.target.value as SavedStatus })}
          className="h-8 cursor-pointer rounded-lg border border-rule-strong bg-surface px-2 text-xs font-medium text-ink transition-colors hover:bg-well disabled:opacity-60"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-3 flex items-center justify-between border-t border-rule pt-3 text-xs">
        <a
          href={issue.html_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-brand hover:underline"
        >
          <ExternalIcon className="size-3.5" />
          GitHub
        </a>
        <button
          type="button"
          onClick={() => remove.mutate(issue.id)}
          disabled={busy}
          className="rounded-md px-1.5 py-0.5 font-medium text-muted transition-colors hover:bg-hard-soft hover:text-hard disabled:opacity-50"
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
  <div className="mt-6">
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
  <div className="mt-6">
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
  <div aria-hidden="true" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="skeleton h-48 rounded-xl" />
    ))}
  </div>
)
