import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'

import { api, type Difficulty, type Kind, type Level } from '../api/client'
import { type BarFilters, FilterBar } from '../components/FilterBar'
import { IssueRow } from '../components/IssueRow'
import { Pagination } from '../components/Pagination'
import { ArrowLeftIcon, ArrowRightIcon, BookIcon, LayersIcon } from '../components/icons'
import { ErrorState, Notice, ResultsSkeleton } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { btnPrimary, card, cardHover, iconTile } from '../components/ui'
import { KIND_ICON, LEVEL_ICON } from '../lib/icons-map'
import { scrollToTop } from '../lib/format'
import { KIND_LABELS, LEVEL_INFO, LEVEL_LOOK, LEVELS, isLevel, kindLabel } from '../lib/levels'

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
  const look = LEVEL_LOOK[level]
  const Icon = LEVEL_ICON[level]

  return (
    <PageLayout>
      <Link
        to="/explore"
        className="-ml-2 inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted transition-colors hover:bg-well hover:text-ink"
      >
        <ArrowLeftIcon /> All levels
      </Link>

      <header className={`${card} mt-3 flex animate-enter flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between`}>
        <div className="flex items-start gap-4">
          <span className={`${iconTile} size-12 ${look.fill} text-white`}>
            <Icon className="size-6" />
          </span>
          <div className="min-w-0 max-w-2xl">
            <p className={`text-xs font-semibold ${look.text}`}>Level {step}</p>
            <h1 className="text-2xl leading-tight font-semibold tracking-[-0.015em] text-ink sm:text-3xl">{info.title}</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-body">{info.who}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{info.what}</p>
          </div>
        </div>
        {summary && (
          <p className="shrink-0 text-sm text-muted md:text-right">
            <span className="block text-3xl font-semibold text-ink tabular-nums">{summary.total.toLocaleString()}</span>
            open, unclaimed issues
          </p>
        )}
      </header>

      {level === 'new' && <GuideCallout />}

      <div className="mt-5 space-y-3">
        <nav aria-label="Kind of work" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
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
                kind={k.value as Kind}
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
              className="h-9 animate-fade rounded-lg px-2.5 text-sm font-medium text-muted transition-colors hover:bg-well hover:text-ink"
            >
              Clear filters
            </button>
          )}
        </section>
      </div>

      <div className="mt-5">
        {issues.isPending ? (
          <ResultsSkeleton />
        ) : issues.isError ? (
          <div>
            <ErrorState message={issues.error.message} onRetry={() => issues.refetch()} />
          </div>
        ) : total === 0 ? (
          <div>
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
            <ul className={`space-y-3 transition-opacity duration-200 ${issues.isPlaceholderData ? 'opacity-50' : ''}`}>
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

type KindChipProps = { label: string; kind?: Kind; count: number | undefined; active: boolean; onClick: () => void }

const KindChip = ({ label, kind, count, active, onClick }: KindChipProps) => {
  const Icon = kind ? KIND_ICON[kind] : LayersIcon
  return (
    <li>
      <button
        type="button"
        aria-pressed={active}
        onClick={onClick}
        className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors ${
          active ? 'border-brand-fill bg-brand-fill text-white' : 'border-rule bg-surface text-body hover:bg-well'
        }`}
      >
        <Icon aria-hidden="true" className="size-4" />
        {label}
        {count !== undefined && (
          <span className={`text-xs tabular-nums ${active ? 'text-white/80' : 'text-muted'}`}>{count}</span>
        )}
      </button>
    </li>
  )
}

const GuideCallout = () => (
  <Link to="/guide" className={`${card} ${cardHover} group mt-4 flex items-center gap-4 p-4`}>
    <span className={`${iconTile} size-10 bg-brand-soft text-brand`}>
      <BookIcon className="size-5" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-semibold text-ink">First time? Start with the guide.</span>
      <span className="block text-sm text-muted">Six steps from picking an issue to opening your pull request.</span>
    </span>
    <ArrowRightIcon className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
  </Link>
)
