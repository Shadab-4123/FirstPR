import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'

import { api, type Kind, type LevelSummary } from '../api/client'
import { ArrowRightIcon, BookIcon } from '../components/icons'
import { Notice } from '../components/ResultStates'
import { PageHero, PageLayout } from '../components/SiteHeader'
import { btnPrimary, card, cardHover, iconTile, pageLead, pageTitle } from '../components/ui'
import { KIND_ICON, LEVEL_ICON } from '../lib/icons-map'
import { LEVEL_INFO, LEVEL_LOOK, LEVELS, kindLabel } from '../lib/levels'

/** Pick your level: three cards, each saying who it's for and what's behind it. */
export const ExplorePage = () => {
  const levels = useQuery({ queryKey: ['levels'], queryFn: api.levels, staleTime: 60_000 })
  const all = (levels.data ?? []).reduce((sum, s) => sum + s.total, 0)

  return (
    <PageLayout
      hero={
        <PageHero>
          <h1 className={pageTitle}>Where are you in your open source journey?</h1>
          <p className={pageLead}>
            Pick the level that sounds like you. Inside, issues are grouped by the kind of work: docs, tests, bug fixes,
            features and more.
          </p>
        </PageHero>
      }
    >
      {levels.isError ? (
        <Notice
          alert
          title="Levels couldn't be loaded."
          action={
            <button type="button" onClick={() => levels.refetch()} className={btnPrimary}>
              Try again
            </button>
          }
        />
      ) : (
        <ol className="grid gap-4 md:grid-cols-3">
          {(levels.data ?? PLACEHOLDER).map((summary, i) => (
            <LevelCard key={summary.level} summary={summary} step={i + 1} all={all} loading={levels.isPending} />
          ))}
        </ol>
      )}

      <Link to="/guide" className={`${card} ${cardHover} group mt-6 flex items-center gap-4 p-5`}>
        <span className={`${iconTile} size-10 bg-brand-soft text-brand`}>
          <BookIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">Never contributed before?</span>
          <span className="block text-sm text-muted">Read your first pull request in 6 steps first. It takes five minutes.</span>
        </span>
        <ArrowRightIcon className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
      </Link>
    </PageLayout>
  )
}

const PLACEHOLDER: LevelSummary[] = LEVELS.map((level) => ({ level, total: 0, kinds: [] }))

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
  const look = LEVEL_LOOK[summary.level]
  const Icon = LEVEL_ICON[summary.level]
  const topKinds = summary.kinds.slice(0, 4)
  const share = all > 0 ? summary.total / all : 0

  return (
    <li
      className={`${card} ${cardHover} flex animate-enter flex-col p-5 sm:p-6`}
      style={{ animationDelay: `${step * 60}ms` }}
    >
      <div className="flex items-center gap-3">
        <span className={`${iconTile} size-10 ${look.fill} text-white`}>
          <Icon className="size-5" />
        </span>
        <div>
          <p className={`text-xs font-semibold ${look.text}`}>Level {step}</p>
          <h2 className="text-lg font-semibold text-ink">{info.title}</h2>
        </div>
      </div>
      <p className="mt-4 text-[15px] leading-relaxed text-body">{info.who}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{info.what}</p>

      <div className="mt-5" aria-live="polite">
        {loading ? (
          <span className="skeleton block h-12" />
        ) : summary.total === 0 ? (
          <p className="text-sm text-muted">No open issues yet. The next daily sync adds more.</p>
        ) : (
          <>
            <p className="flex items-baseline justify-between gap-3">
              <span className="text-2xl font-semibold text-ink tabular-nums">
                {summary.total.toLocaleString()} <span className="text-sm font-normal text-muted">open issues</span>
              </span>
              <span className="text-xs text-muted tabular-nums">{Math.round(share * 100)}%</span>
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-well" aria-hidden="true">
              <div
                className={`h-full origin-left animate-[grow_0.8s_var(--ease-out)_both] rounded-full ${look.bar}`}
                style={{ width: `${share * 100}%` }}
              />
            </div>
          </>
        )}
      </div>

      {topKinds.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {topKinds.map((k) => {
            const KindIcon = KIND_ICON[k.value as Kind] ?? KIND_ICON.other
            return (
              <li key={k.value} className="inline-flex items-center gap-1 rounded-full border border-rule px-2.5 py-0.5 text-xs text-body">
                <KindIcon className="size-3.5 text-muted" />
                {kindLabel(k.value)}
                <span className="text-muted tabular-nums">{k.count}</span>
              </li>
            )
          })}
        </ul>
      )}

      <div className="mt-auto pt-6">
        <Link
          to={`/explore/${summary.level}`}
          className={`flex h-10 items-center justify-center gap-2 rounded-lg ${look.fill} text-sm font-medium text-white transition-[filter] hover:brightness-110`}
        >
          Explore level {step} issues
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    </li>
  )
}
