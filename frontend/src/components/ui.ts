// Shared class strings, so every page draws buttons, boxes and text the same way.

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap select-none ' +
  'transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] ' +
  'disabled:pointer-events-none disabled:opacity-50'

/** The one main action on a screen: ink on paper. */
export const btnPrimary = `${btnBase} h-10 bg-accent px-4 text-on-accent hover:bg-accent-hover`

export const btnSecondary = `${btnBase} h-10 border border-rule-strong bg-surface px-4 text-ink hover:bg-well`

export const btnGhost = `${btnBase} h-9 px-3 text-muted hover:bg-well hover:text-ink`

/** A quiet bordered region (forms, panels). Lists use hairline dividers instead. */
export const panel = 'rounded-xl border border-rule bg-surface'

/** An inline text link inside prose. */
export const textLink =
  'font-medium text-ink underline decoration-rule-strong underline-offset-[3px] transition-colors hover:decoration-ink'

export const chip = 'inline-flex items-center rounded-md bg-well px-1.5 py-0.5 text-xs text-body'

/** The standard centred container: up to 1280px wide (as on GitHub and most product sites),
 *  so laptops use nearly the whole width and big monitors don't stretch the layout. */
export const pageWidth = 'mx-auto w-full max-w-7xl px-5 sm:px-8'

/** Page title and the line under it, shared by every page. */
export const pageTitle = 'text-3xl font-semibold tracking-[-0.025em] text-balance text-ink sm:text-4xl'
export const pageLead = 'mt-3 max-w-prose text-[15px] leading-relaxed text-muted'

/** Section heading inside a page. */
export const sectionTitle = 'text-lg font-semibold tracking-tight text-ink'

/** Small label for a group of facts or a column header. */
export const label = 'text-xs font-medium text-muted'
