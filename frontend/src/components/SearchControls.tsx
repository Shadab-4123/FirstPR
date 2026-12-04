import { useEffect, useRef, useState } from 'react'

import type { FilterMeta } from '../api/client'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import type { IssueFilters } from '../hooks/useIssueFilters'
import { LanguageDot } from '../lib/languages'
import { FilterBar } from './FilterBar'
import { SearchIcon, StarIcon, XIcon } from './icons'

/** One-tap starting points: each is just a combination of the filters. */
const PRESETS: { label: string; language?: string; stars?: boolean; filters: Partial<IssueFilters> }[] = [
  { label: 'Python, easy', language: 'Python', filters: { language: 'Python', difficulty: 'easy', minStars: 0 } },
  { label: 'TypeScript, easy', language: 'TypeScript', filters: { language: 'TypeScript', difficulty: 'easy', minStars: 0 } },
  { label: 'Go', language: 'Go', filters: { language: 'Go', difficulty: '', minStars: 0 } },
  { label: 'Rust', language: 'Rust', filters: { language: 'Rust', difficulty: '', minStars: 0 } },
  { label: '1,000+ stars', stars: true, filters: { language: '', difficulty: '', minStars: 1000 } },
]

type SearchControlsProps = {
  filters: IssueFilters
  meta: FilterMeta | undefined
  onChange: (changes: Partial<IssueFilters>) => void
  onReset: () => void
}

/** The search field, the filters, and quick picks. */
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
  const isPreset = (p: (typeof PRESETS)[number]) =>
    (p.filters.language ?? '') === filters.language &&
    (p.filters.difficulty ?? '') === filters.difficulty &&
    (p.filters.minStars ?? 0) === filters.minStars

  return (
    <section aria-label="Filter issues">
      <label
        className="group flex h-12 items-center gap-3 rounded-xl border border-rule-strong bg-surface px-4 shadow-card transition-[border-color,box-shadow]
          focus-within:border-brand-dot focus-within:shadow-[0_0_0_3px] focus-within:shadow-brand-dot/25"
      >
        <SearchIcon className="size-5 shrink-0 text-muted" />
        <span className="sr-only">Search titles and descriptions</span>
        <input
          ref={input}
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search issues, e.g. docs typo, parser"
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {text ? (
          <button
            type="button"
            onClick={() => {
              setText('')
              input.current?.focus()
            }}
            aria-label="Clear search"
            className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-well hover:text-ink"
          >
            <XIcon className="size-4" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden shrink-0 rounded border border-rule-strong px-1.5 font-mono text-xs leading-5 text-muted sm:block"
          >
            /
          </kbd>
        )}
      </label>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <FilterBar filters={filters} meta={meta} onChange={onChange} />
        {filtered && (
          <button
            type="button"
            onClick={onReset}
            className="h-9 animate-fade rounded-lg px-2.5 text-sm font-medium text-muted transition-colors hover:bg-well hover:text-ink"
          >
            Reset filters
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-muted">Quick picks:</span>
        {PRESETS.map((preset) => {
          const on = isPreset(preset)
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(preset.filters)}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors ${
                on
                  ? 'border-brand-fill bg-brand-fill text-white'
                  : 'border-rule bg-surface text-body hover:border-brand-line hover:text-brand'
              }`}
            >
              {preset.language && <LanguageDot name={preset.language} className="size-2" />}
              {preset.stars && <StarIcon className="size-3.5" />}
              {preset.label}
            </button>
          )
        })}
      </div>
    </section>
  )
}
