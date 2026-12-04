import type { Difficulty, FilterMeta } from '../api/client'
import { DIFFICULTY_OPTIONS, type FilterOption, STAR_OPTIONS, languageOptions } from '../lib/filterOptions'
import { ChevronDownIcon, XIcon } from './icons'

export type BarFilters = { language: string; difficulty: Difficulty | ''; minStars: number }

/** Language, Size and Stars as a row of pills: each is a real <select>, so phones get their own picker. */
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

/** "Language · Python ▾". The <select> lies invisibly over the pill, so any click opens it;
 *  a set filter gets its own × to clear it in one click. */
export const PillSelect = ({
  label,
  value,
  onChange,
  options,
  clearable = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: FilterOption[]
  clearable?: boolean
}) => {
  const chosen = value !== options[0].value // the first option is always "any"/the default
  const text = chosen || !clearable ? options.find((o) => o.value === value)?.text ?? value : null
  return (
    <span
      className={`group relative inline-flex h-8 items-center rounded-full border text-sm transition-colors
        has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${
          chosen ? 'border-ink bg-ink text-paper' : 'border-control/50 bg-surface text-body hover:border-control'
        }`}
    >
      <span className={`flex items-center gap-1.5 pl-3 ${chosen && clearable ? 'pr-1' : 'pr-2.5'}`}>
        <span className={chosen ? 'text-paper/70' : 'text-muted'}>{label}</span>
        {text && <span className={`max-w-32 truncate font-medium ${chosen ? '' : 'text-ink'}`}>{text.replace(/ stars$/, '')}</span>}
        {!(chosen && clearable) && <ChevronDownIcon className="size-3.5 opacity-60" />}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.value === options[0].value && clearable ? 'Any' : o.text}
          </option>
        ))}
      </select>
      {chosen && clearable && (
        <button
          type="button"
          onClick={() => onChange(options[0].value)}
          aria-label={`Clear ${label.toLowerCase()}`}
          className="relative z-10 mr-1 flex size-6 items-center justify-center rounded-full text-paper/70 transition-colors hover:bg-paper/15 hover:text-paper"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </span>
  )
}
