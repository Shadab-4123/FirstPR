import type { ReactNode } from 'react'

import type { Difficulty, FilterMeta } from '../api/client'
import { DIFFICULTY_OPTIONS, type FilterOption, STAR_OPTIONS, languageOptions } from '../lib/filterOptions'
import { LanguageDot } from '../lib/languages'
import { ChevronDownIcon, XIcon } from './icons'

export type BarFilters = { language: string; difficulty: Difficulty | ''; minStars: number }

/** Language, Size and Stars as a row of buttons; each is a real <select>, so phones get their own picker. */
export const FilterBar = ({
  filters,
  meta,
  onChange,
  className = '',
}: {
  filters: BarFilters
  meta: FilterMeta | undefined
  onChange: (changes: Partial<BarFilters>) => void
  className?: string
}) => (
  <div className={`flex flex-wrap items-center gap-2 ${className}`}>
    <PillSelect
      label="Language"
      icon={filters.language ? <LanguageDot name={filters.language} /> : undefined}
      value={filters.language}
      options={languageOptions(meta)}
      onChange={(language) => onChange({ language })}
    />
    <PillSelect
      label="Size"
      value={filters.difficulty}
      options={DIFFICULTY_OPTIONS}
      onChange={(d) => onChange({ difficulty: d as Difficulty | '' })}
    />
    <PillSelect
      label="Stars"
      value={String(filters.minStars)}
      options={STAR_OPTIONS}
      onChange={(v) => onChange({ minStars: Number(v) })}
    />
  </div>
)

/** "Language: Python ▾". The <select> lies invisibly over the button, so any tap opens it;
 *  a set filter turns indigo and gets its own × to clear it in one tap. */
export const PillSelect = ({
  label,
  value,
  onChange,
  options,
  icon,
  clearable = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: FilterOption[]
  icon?: ReactNode
  clearable?: boolean
}) => {
  const chosen = value !== options[0].value // the first option is always "any"/the default
  const text = chosen || !clearable ? (options.find((o) => o.value === value)?.text ?? value) : null
  const active = chosen && clearable
  return (
    <span
      className={`relative inline-flex h-9 max-w-full items-center rounded-lg border text-sm transition-colors
        has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-dot ${
          active ? 'border-brand-line bg-brand-soft text-brand' : 'border-rule-strong bg-surface text-body hover:bg-well'
        }`}
    >
      <span className={`flex min-w-0 items-center gap-1.5 pl-3 ${active ? 'pr-1' : 'pr-2.5'}`}>
        {icon}
        <span className={active ? '' : 'text-muted'}>
          {label}
          {text && ':'}
        </span>
        {text && <span className="truncate font-medium">{text.replace(/ stars$/, '')}</span>}
        {!active && <ChevronDownIcon className="size-3.5 shrink-0 opacity-60" />}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="absolute inset-0 w-full cursor-pointer appearance-none opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.value === options[0].value && clearable ? 'Any' : o.text}
          </option>
        ))}
      </select>
      {active && (
        <button
          type="button"
          onClick={() => onChange(options[0].value)}
          aria-label={`Clear ${label.toLowerCase()}`}
          className="relative z-10 mr-1 flex size-7 items-center justify-center rounded-md transition-colors hover:bg-brand-line/50"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </span>
  )
}
