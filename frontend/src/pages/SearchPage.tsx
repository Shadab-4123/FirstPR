import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { api } from '../api/client'
import { IssueRow } from '../components/IssueRow'
import { Pagination } from '../components/Pagination'
import { EmptyState, ErrorState, ResultsSkeleton } from '../components/ResultStates'
import { SearchControls } from '../components/SearchControls'
import { Freshness, PageLayout } from '../components/SiteHeader'
import { PAGE_SIZE, useIssueFilters } from '../hooks/useIssueFilters'
import { scrollToTop } from '../lib/format'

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

  return (
    <PageLayout>
      <header className="max-w-2xl">
        <h1 className="text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-ink sm:text-5xl">
          Find an open-source issue you can actually take.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
          Open, unclaimed issues in active repos, each with an honest size estimate. Taken ones are hidden.
        </p>
        <Freshness className="mt-5" />
      </header>

      <div className="mt-10">
        <SearchControls key={resetKey} filters={filters} meta={meta.data} onChange={update} onReset={resetFilters} />
      </div>

      <p className="mt-8 border-b border-rule pb-3 text-[13px] text-muted tabular-nums" aria-live="polite">
        {issues.data
          ? total === 0
            ? 'No matches'
            : `Showing ${first.toLocaleString()}–${Math.min(first + PAGE_SIZE - 1, total).toLocaleString()} of ${total.toLocaleString()}`
          : ' '}
      </p>

      {issues.isPending ? (
        <ResultsSkeleton />
      ) : issues.isError ? (
        <div className="mt-6">
          <ErrorState message={issues.error.message} onRetry={() => issues.refetch()} />
        </div>
      ) : total === 0 ? (
        <div className="mt-6">
          <EmptyState onReset={resetFilters} />
        </div>
      ) : (
        <>
          <ul className={`transition-opacity duration-200 ${issues.isPlaceholderData ? 'opacity-50' : ''}`}>
            {issues.data.items.map((issue, i) => (
              <IssueRow key={issue.id} issue={issue} index={i} />
            ))}
          </ul>
          <Pagination page={filters.page} pageSize={PAGE_SIZE} total={total} onPage={goToPage} />
        </>
      )}
    </PageLayout>
  )
}
