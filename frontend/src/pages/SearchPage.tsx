import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'

import { api, type SortKey } from '../api/client'
import { PillSelect } from '../components/FilterBar'
import { ArrowRightIcon, BookIcon } from '../components/icons'
import { IssueRow } from '../components/IssueRow'
import { Pagination } from '../components/Pagination'
import { EmptyState, ErrorState, ResultsSkeleton } from '../components/ResultStates'
import { SearchControls } from '../components/SearchControls'
import { Freshness, PageHero, PageLayout } from '../components/SiteHeader'
import { card, cardHover, iconTile } from '../components/ui'
import { PAGE_SIZE, useIssueFilters } from '../hooks/useIssueFilters'
import { SORT_OPTIONS } from '../lib/filterOptions'
import { scrollToTop } from '../lib/format'
import { LEVEL_ICON } from '../lib/icons-map'
import { LEVEL_INFO, LEVEL_LOOK, LEVELS } from '../lib/levels'

export const SearchPage = () => {
  const { filters, query, update } = useIssueFilters()
  const [resetKey, setResetKey] = useState(0)

  const meta = useQuery({ queryKey: ['meta'], queryFn: api.filterMeta, staleTime: 60_000 })
  const issues = useQuery({
    queryKey: ['issues', query],
    queryFn: () => api.searchIssues(query),
    placeholderData: keepPreviousData, // keep old results on screen while the next page loads
  })

  const resetFilters = () => {
    update({ language: '', difficulty: '', minStars: 0, q: '', sort: 'relevance' })
    setResetKey((k) => k + 1) // remounts the controls so the search box clears too
  }

  const goToPage = (page: number) => {
    update({ page })
    scrollToTop()
  }

  const total = issues.data?.total ?? 0
  const first = (filters.page - 1) * PAGE_SIZE + 1

  const hero = (
    <PageHero>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:gap-12">
        <div className="min-w-0">
          <h1 className="text-[1.9rem] leading-[1.15] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-5xl">
            Find an open-source issue you can actually fix.
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-lg">
            Every issue is open, unclaimed and in an active repo, with an honest estimate of its size. Taken ones are
            hidden.
          </p>
          <Freshness className="mt-4" />
          <div className="mt-6">
            <SearchControls key={resetKey} filters={filters} meta={meta.data} onChange={update} onReset={resetFilters} />
          </div>
        </div>
        <LevelShortcuts />
      </div>
    </PageHero>
  )

  return (
    <PageLayout hero={hero}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-lg font-semibold text-ink">Open issues</p>
          <p className="text-sm text-muted tabular-nums" aria-live="polite">
            {issues.data
              ? total === 0
                ? 'No matches'
                : `Showing ${first.toLocaleString()}–${Math.min(first + PAGE_SIZE - 1, total).toLocaleString()} of ${total.toLocaleString()}`
              : ' '}
          </p>
        </div>
        <PillSelect
          label="Sort"
          value={filters.sort}
          options={SORT_OPTIONS}
          clearable={false}
          onChange={(sort) => update({ sort: sort as SortKey })}
        />
      </div>

      {issues.isPending ? (
        <ResultsSkeleton />
      ) : issues.isError ? (
        <ErrorState message={issues.error.message} onRetry={() => issues.refetch()} />
      ) : total === 0 ? (
        <EmptyState onReset={resetFilters} />
      ) : (
        <>
          <ul className={`space-y-3 transition-opacity duration-200 ${issues.isPlaceholderData ? 'opacity-50' : ''}`}>
            {issues.data.items.map((issue, i) => (
              <IssueRow key={issue.id} issue={issue} index={i} />
            ))}
          </ul>
          <Pagination page={filters.page} pageSize={PAGE_SIZE} total={total} onPage={goToPage} />
        </>
      )}

      <Link to="/guide" className={`${card} ${cardHover} group mt-10 flex items-center gap-4 p-5`}>
        <span className={`${iconTile} size-10 bg-brand-soft text-brand`}>
          <BookIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">Never opened a pull request?</span>
          <span className="block text-sm text-muted">The guide takes you from picking an issue to opening your PR, in six steps.</span>
        </span>
        <ArrowRightIcon className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
      </Link>
    </PageLayout>
  )
}

/** Beside the search: the three levels, with how many issues each has. Real shortcuts, not decoration. */
const LevelShortcuts = () => {
  const levels = useQuery({ queryKey: ['levels'], queryFn: api.levels, staleTime: 60_000 })
  return (
    <nav aria-label="Browse by level" className="hidden lg:block">
      <p className="text-sm font-semibold text-ink">Or browse by level</p>
      <ul className="mt-3 space-y-2">
        {LEVELS.map((level, i) => {
          const Icon = LEVEL_ICON[level]
          const total = levels.data?.find((s) => s.level === level)?.total
          return (
            <li key={level}>
              <Link
                to={`/explore/${level}`}
                className="group flex items-center gap-3 rounded-xl border border-rule p-3 transition-colors hover:border-rule-strong hover:bg-well/60"
              >
                <span className={`${iconTile} size-9 ${LEVEL_LOOK[level].fill} text-white`}>
                  <Icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{LEVEL_INFO[level].title}</span>
                  <span className="block text-xs text-muted tabular-nums">
                    Level {i + 1}
                    {total !== undefined && ` · ${total.toLocaleString()} issues`}
                  </span>
                </span>
                <ArrowRightIcon className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
