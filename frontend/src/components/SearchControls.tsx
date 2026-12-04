import { useEffect, useRef, useState } from 'react'

import type { FilterMeta, SortKey } from '../api/client'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import type { IssueFilters } from '../hooks/useIssueFilters'
import { FilterBar, PillSelect } from './FilterBar'
import { SearchIcon, XIcon } from './icons'

const SORT_LABELS: Record<SortKey, string> = {
  relevance: 'Best match',
  newest: 'Newest',
  updated: 'Recently updated',
  stars: 'Most stars',
}
const SORT_OPTIONS = Object.entries(SORT_LABELS).map(([value, text]) => ({ value, text }))

type SearchControlsProps = {
  filters: IssueFilters
  meta: FilterMeta | undefined
  onChange: (changes: Partial<IssueFilters>) => void
  onReset: () => void
}

/** One search field, then the filters and sort as a single row of pills. */
export const SearchControls = ({ filters, meta, onChange, onReset }: SearchControlsProps) => {
  const [text, setText] = useState(filters.q)
  const debouncedText = useDebouncedValue(text, 300)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (debouncedText !== filters.q) onChange({ q: debouncedText })
    // Only react to the user's typing settling, not to every filters change.
  }, [debouncedText]) // eslint-disable-line react-hooks/exhaustive-deps

  // "/" jumps to the search field from anywhere on the page, as on GitHub.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.key !== '/' || e.metaKey || e.ctrlKey || target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return
      if (document.querySelector('dialog[open]')) return
      e.preventDefault()
      input.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const filtered = Boolean(filters.language || filters.difficulty || filters.minStars || filters.q)

  return (
    <section aria-label="Filter issues" className="space-y-3">
      <label
        className="group flex h-12 items-center gap-3 rounded-xl border border-control/60 bg-surface px-4 transition-[border-color,box-shadow]
          focus-within:border-ink focus-within:shadow-[0_0_0_4px] focus-within:shadow-ink/10 hover:border-control"
      >
        <SearchIcon className="size-[18px] text-muted transition-colors group-focus-within:text-ink" />
        <span className="sr-only">Search titles and descriptions</span>
        <input
          ref={input}
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search issues: docs typo, parser, CLI flag…"
          className="h-full w-full bg-transparent text-[15px] outline-none text-ink placeholder:text-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {text ? (
          <button
            type="button"
            onClick={() => {
              setText('')
              input.current?.focus()
            }}
            aria-label="Clear search"
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-well hover:text-ink"
          >
            <XIcon className="size-4" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden shrink-0 rounded border border-rule-strong px-1.5 font-mono text-[11px] leading-5 text-muted sm:block"
          >
            /
          </kbd>
        )}
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <FilterBar filters={filters} meta={meta} onChange={onChange} />
        {filtered && (
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset filters"
            className="h-8 animate-fade rounded-full px-2.5 text-sm text-muted transition-colors hover:text-ink"
          >
            Reset
          </button>
        )}
        <div className="ml-auto">
          <PillSelect
            label="Sort"
            value={filters.sort}
            options={SORT_OPTIONS}
            clearable={false}
            onChange={(sort) => onChange({ sort: sort as SortKey })}
          />
        </div>
      </div>
    </section>
  )
}
