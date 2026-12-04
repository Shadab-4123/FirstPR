import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'

import { api, type LevelSummary } from '../api/client'
import { ArrowRightIcon } from '../components/icons'
import { Notice } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { btnPrimary, pageLead, pageTitle, textLink } from '../components/ui'
import { LEVEL_INFO, kindLabel } from '../lib/levels'

/** Pick your level: three columns, each saying who it's for and what's behind it. */
export const ExplorePage = () => {
  const levels = useQuery({ queryKey: ['levels'], queryFn: api.levels, staleTime: 60_000 })
  const all = (levels.data ?? []).reduce((sum, s) => sum + s.total, 0)

  return (
    <PageLayout>
      <h1 className={`${pageTitle} max-w-[22ch]`}>Where are you in your open source journey?</h1>
      <p className={pageLead}>
        Pick the level that sounds like you. Inside, issues are grouped by the kind of work: docs, tests, bug fixes,
        features and more.
      </p>

      {levels.isError ? (
        <div className="mt-12">
          <Notice
            alert
            title="Levels couldn't be loaded."
            action={
              <button type="button" onClick={() => levels.refetch()} className={btnPrimary}>
                Try again
              </button>
            }
          />
        </div>
      ) : (
        <ol className="mt-12 grid overflow-hidden rounded-2xl border border-rule md:grid-cols-3">
          {(levels.data ?? PLACEHOLDER).map((summary, i) => (
            <LevelCard key={summary.level} summary={summary} step={i + 1} all={all} loading={levels.isPending} />
          ))}
        </ol>
      )}

      <p className="mt-8 text-sm text-muted">
        Never contributed before? Read{' '}
        <Link to="/guide" className={textLink}>
          your first pull request in 6 steps
        </Link>{' '}
        first. It takes five minutes.
      </p>
    </PageLayout>
  )
}

const PLACEHOLDER: LevelSummary[] = (['new', 'some', 'experienced'] as const).map((level) => ({
  level,
  total: 0,
  kinds: [],
}))

const LevelCard = ({
  summary,
  step,
  all,
  loading,
}: {
  summary: LevelSummary
  step: number
  all: number
  loading: boolean
}) => {
  const info = LEVEL_INFO[summary.level]
  const topKinds = summary.kinds.slice(0, 3)
  const share = all > 0 ? summary.total / all : 0

  return (
    <li
      className="group relative flex animate-enter flex-col border-b border-rule p-6 transition-colors last:border-b-0 hover:bg-well/50 sm:p-8 md:border-r md:border-b-0 md:last:border-r-0"
      style={{ animationDelay: `${step * 60}ms` }}
    >
      <span className="text-sm text-muted">Level {step}</span>
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-ink">
        <Link to={`/explore/${summary.level}`} className="after:absolute after:inset-0">
          {info.title}
        </Link>
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-body">{info.who}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">{info.what}</p>

      <div className="mt-auto pt-10" aria-live="polite">
        {loading ? (
          <span className="skeleton block h-14" />
        ) : summary.total === 0 ? (
          <p className="text-sm text-muted">No open issues yet. The next daily sync adds more.</p>
        ) : (
          <>
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-3xl font-semibold tracking-tight text-ink tabular-nums">
                {summary.total.toLocaleString()}
              </span>
              <span className="text-xs text-muted tabular-nums">{Math.round(share * 100)}% of open issues</span>
            </p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-well" aria-hidden="true">
              <div
                className="h-full origin-left animate-[grow_0.9s_var(--ease-out)_both] rounded-full bg-ink"
                style={{ width: `${share * 100}%` }}
              />
            </div>
            <p className="mt-3 text-sm text-muted">
              Mostly {topKinds.map((k) => kindLabel(k.value).toLowerCase()).join(', ')}
            </p>
          </>
        )}
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink">
          Explore level {step} issues
          <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </li>
  )
}
