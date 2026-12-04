import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'

import { api, type Difficulty, type Kind, type Level } from '../api/client'
import { type BarFilters, FilterBar } from '../components/FilterBar'
import { IssueRow } from '../components/IssueRow'
import { Pagination } from '../components/Pagination'
import { ArrowLeftIcon, ArrowRightIcon } from '../components/icons'
import { ErrorState, Notice, ResultsSkeleton } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { btnPrimary, pageLead, pageTitle } from '../components/ui'
import { scrollToTop } from '../lib/format'
import { KIND_LABELS, LEVEL_INFO, LEVELS, isLevel, kindLabel } from '../lib/levels'

const PAGE_SIZE = 20

export const LevelPage = () => {
  const { level } = useParams()
  if (!isLevel(level)) return <Navigate to="/explore" replace />
  return <LevelIssues level={level} />
}

const LevelIssues = ({ level }: { level: Level }) => {
  const info = LEVEL_INFO[level]
  // The chosen type, filters and page live in the URL, like the search page's filters.
  const [params, setParams] = useSearchParams()
  const kindParam = params.get('kind')
  const kind = kindParam && kindParam in KIND_LABELS ? (kindParam as Kind) : undefined
  const page = Math.max(1, Number(params.get('page')) || 1)
  const difficultyParam = params.get('difficulty') ?? ''
  const filters: BarFilters = {
    language: params.get('language') ?? '',
    difficulty: (['easy', 'medium', 'hard'].includes(difficultyParam) ? difficultyParam : '') as Difficulty | '',
    minStars: Math.max(0, Number(params.get('min_stars')) || 0),
  }
  const filtered = Boolean(filters.language || filters.difficulty || filters.minStars)

  const meta = useQuery({ queryKey: ['meta'], queryFn: api.filterMeta, staleTime: 60_000 })
  const levels = useQuery({ queryKey: ['levels'], queryFn: api.levels, staleTime: 60_000 })
  const summary = levels.data?.find((s) => s.level === level)
  const query = {
    level,
    kind,
    page,
    page_size: PAGE_SIZE,
    sort: 'relevance' as const,
    ...(filters.language && { language: filters.language }),
    ...(filters.difficulty && { difficulty: [filters.difficulty] }),
    ...(filters.minStars && { min_stars: filters.minStars }),
  }
  const issues = useQuery({
    queryKey: ['issues', query],
    queryFn: () => api.searchIssues(query),
    placeholderData: keepPreviousData,
  })

  /** Any change except paging goes back to page 1. */
  const choose = (next: { kind?: Kind; page?: number } & Partial<BarFilters>) => {
    const nextKind = 'kind' in next ? next.kind : kind
    const f = { ...filters, ...next }
    const entries: [string, string][] = []
    if (nextKind) entries.push(['kind', nextKind])
    if (f.language) entries.push(['language', f.language])
    if (f.difficulty) entries.push(['difficulty', f.difficulty])
    if (f.minStars) entries.push(['min_stars', String(f.minStars)])
    if (next.page && next.page > 1) entries.push(['page', String(next.page)])
    setParams(entries)
  }
  const clearFilters = () => choose({ language: '', difficulty: '', minStars: 0 })
  const total = issues.data?.total ?? 0

  const step = LEVELS.indexOf(level) + 1

  return (
    <PageLayout>
      <Link
        to="/explore"
        className="-ml-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm text-muted transition-colors hover:bg-well hover:text-ink"
      >
        <ArrowLeftIcon /> All levels
      </Link>

      <header className="mt-6 max-w-2xl">
        <p className="text-sm text-muted">Level {step}</p>
        <h1 className={`${pageTitle} mt-3`}>{info.title}</h1>
        <p className="mt-3 text-base leading-relaxed text-body">{info.who}</p>
        <p className={`${pageLead} mt-1 text-sm`}>{info.what}</p>
        {summary && (
          <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-open-dot" />
            <span>
              <span className="font-medium text-ink tabular-nums">{summary.total.toLocaleString()}</span> open,
              unclaimed issues
            </span>
          </p>
        )}
      </header>

      {level === 'new' && <GuideCallout />}

      <div className="mt-10 space-y-4">
        <nav aria-label="Kind of work" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <ul className="flex gap-1.5 whitespace-nowrap sm:flex-wrap">
            {/* Counts are for the whole level, so they'd mislead once other filters are set. */}
            <KindChip
              label="Everything"
              count={filtered ? undefined : summary?.total}
              active={!kind}
              onClick={() => choose({ kind: undefined })}
            />
            {summary?.kinds.map((k) => (
              <KindChip
                key={k.value}
                label={kindLabel(k.value)}
                count={filtered ? undefined : k.count}
                active={kind === k.value}
                onClick={() => choose({ kind: k.value as Kind })}
              />
            ))}
          </ul>
        </nav>
        <section aria-label="Filter these issues" className="flex flex-wrap items-center gap-2">
          <FilterBar filters={filters} meta={meta.data} onChange={(changes) => choose(changes)} />
          {filtered && (
            <button
              type="button"
              onClick={clearFilters}
              className="h-8 animate-fade rounded-full px-2.5 text-sm text-muted transition-colors hover:text-ink"
            >
              Clear filters
            </button>
          )}
        </section>
      </div>

      <div className="mt-6 border-t border-rule">
        {issues.isPending ? (
          <ResultsSkeleton />
        ) : issues.isError ? (
          <div className="mt-6">
            <ErrorState message={issues.error.message} onRetry={() => issues.refetch()} />
          </div>
        ) : total === 0 ? (
          <div className="mt-6">
          <Notice
            title={filtered ? 'No issues match these filters.' : 'Nothing here yet.'}
            action={
              filtered && (
                <button type="button" onClick={clearFilters} className={btnPrimary}>
                  Clear filters
                </button>
              )
            }
          >
            {filtered
              ? 'Try another language, any size, or fewer stars.'
              : level === 'experienced'
              ? 'Experienced-level issues come from "help wanted" labels and bugs in big projects, which the daily sync is starting to collect. Check back tomorrow.'
              : 'Try another kind of work, or another level.'}
          </Notice>
          </div>
        ) : (
          <>
            <ul className={`transition-opacity duration-200 ${issues.isPlaceholderData ? 'opacity-50' : ''}`}>
              {issues.data.items.map((issue, i) => (
                <IssueRow key={issue.id} issue={issue} index={i} />
              ))}
            </ul>
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={total}
              onPage={(p) => {
                choose({ page: p })
                scrollToTop()
              }}
            />
          </>
        )}
      </div>
    </PageLayout>
  )
}

type KindChipProps = { label: string; count: number | undefined; active: boolean; onClick: () => void }

const KindChip = ({ label, count, active, onClick }: KindChipProps) => (
  <li>
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm transition-colors ${
        active ? 'bg-well font-medium text-ink' : 'text-muted hover:bg-well/60 hover:text-ink'
      }`}
    >
      {label}
      {count !== undefined && <span className="text-xs text-muted tabular-nums">{count}</span>}
    </button>
  </li>
)

const GuideCallout = () => (
  <Link
    to="/guide"
    className="group mt-8 flex max-w-2xl items-center justify-between gap-4 rounded-xl border border-rule px-5 py-4 transition-colors hover:border-rule-strong hover:bg-well/50"
  >
    <span>
      <span className="block text-sm font-medium text-ink">First time? Start with the guide.</span>
      <span className="block text-sm text-muted">Six steps from picking an issue to opening your pull request.</span>
    </span>
    <ArrowRightIcon className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
  </Link>
)
