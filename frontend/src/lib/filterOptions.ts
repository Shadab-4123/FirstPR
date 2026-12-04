import type { FilterMeta, SortKey } from '../api/client'

/** Choices for the Language / Size / Stars filters, shared by the search and level pages. */
export type FilterOption = { value: string; text: string }

export const languageOptions = (meta: FilterMeta | undefined): FilterOption[] => [
  { value: '', text: 'Any language' },
  ...(meta?.languages ?? []).map((l) => ({ value: l.value, text: l.value })),
]

export const DIFFICULTY_OPTIONS: FilterOption[] = [
  { value: '', text: 'Any size' },
  { value: 'easy', text: 'Easy' },
  { value: 'medium', text: 'Medium' },
  { value: 'hard', text: 'Hard' },
]

export const STAR_OPTIONS: FilterOption[] = [0, 100, 1000, 10000].map((n) => ({
  value: String(n),
  text: n === 0 ? 'Any number of stars' : `${n.toLocaleString()}+ stars`,
}))

export const SORT_OPTIONS: { value: SortKey; text: string }[] = [
  { value: 'relevance', text: 'Best match' },
  { value: 'newest', text: 'Newest' },
  { value: 'updated', text: 'Recently updated' },
  { value: 'stars', text: 'Most stars' },
]
