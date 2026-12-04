// Shared class strings, so every page draws buttons, cards and text the same way.

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap select-none ' +
  'transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50'

/** The one main action on a screen: indigo, as in the logo. */
export const btnPrimary = `${btnBase} h-10 bg-brand-fill px-4 text-white hover:bg-brand-fill-hover`

export const btnSecondary = `${btnBase} h-10 border border-rule-strong bg-surface px-4 text-ink shadow-card hover:bg-well`

export const btnGhost = `${btnBase} h-9 px-3 text-muted hover:bg-well hover:text-ink`

/** A card: the basic building block of every page. */
export const card = 'rounded-xl border border-rule bg-surface shadow-card'
export const cardHover = 'transition-[border-color,box-shadow] duration-200 hover:border-rule-strong hover:shadow-lift'
export const panel = card

/** An inline text link inside prose. */
export const textLink = 'font-medium text-brand underline-offset-2 hover:underline'

export const chip = 'inline-flex items-center gap-1 rounded-full bg-well px-2 py-0.5 text-xs font-medium text-body'

export const pageWidth = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'

/** Page title and the line under it, shared by every page. */
export const pageTitle = 'text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] text-balance text-ink sm:text-4xl'
export const pageLead = 'mt-2 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base'

/** Section heading inside a page or card. */
export const sectionTitle = 'text-base font-semibold text-ink sm:text-lg'

/** Small label for a group of facts. */
export const label = 'text-xs font-medium text-muted'

/** Titles from GitHub can hold one very long word (a class name, a URL): let it break anywhere
 *  rather than push the page wider than a phone. */
export const breakAnywhere = '[overflow-wrap:anywhere]'

/** Tinted tiles holding an icon, coloured by meaning. Used sparingly: level and kind badges. */
export const TILE = {
  brand: 'bg-brand-soft text-brand',
  green: 'bg-easy-soft text-easy',
  amber: 'bg-medium-soft text-medium',
  rose: 'bg-hard-soft text-hard',
  sky: 'bg-sky-soft text-sky',
  violet: 'bg-violet-soft text-violet',
} as const
export type Tone = keyof typeof TILE
export const iconTile = 'flex shrink-0 items-center justify-center rounded-lg'
