import type { Kind, Level } from '../api/client'

type LevelInfo = {
  title: string
  short: string // for the small tag on each result
  who: string // one line: is this me?
  what: string // what the issues in this level are like, and how they got here
}

/** One description per level, shared by every page so they never disagree. */
export const LEVEL_INFO: Record<Level, LevelInfo> = {
  new: {
    title: 'New to open source',
    short: 'For newcomers',
    who: "You've never opened a pull request, or only one or two.",
    what: 'Maintainers labelled these "good first issue", and our size estimate doesn\'t flag them as large.',
  },
  some: {
    title: 'Some experience',
    short: 'Some experience',
    who: "You've had a few PRs merged and can find your way around an unfamiliar codebase.",
    what: 'Beginner-labelled issues that look bigger, plus "help wanted" issues that look small.',
  },
  experienced: {
    title: 'Experienced',
    short: 'Experienced',
    who: "You're comfortable with large codebases, reviews and a maintainer's standards.",
    what: '"Help wanted" issues that look substantial, and open bugs in projects with 1,000+ stars.',
  },
}

export const LEVELS: Level[] = ['new', 'some', 'experienced']

export const KIND_LABELS: Record<Kind, string> = {
  docs: 'Documentation',
  tests: 'Tests',
  translation: 'Translation',
  performance: 'Performance',
  bug: 'Bug fixes',
  feature: 'Features',
  other: 'Other',
}

export const isLevel = (value: string | undefined): value is Level =>
  LEVELS.includes(value as Level)

/** Display name for a kind coming from the API (falls back to the raw value). */
export const kindLabel = (value: string): string => KIND_LABELS[value as Kind] ?? value

/** Each level's look, used by every page that shows levels: level 1 green (start here),
 *  2 blue, 3 purple. Fills keep white text in both themes. */
export const LEVEL_LOOK: Record<
  Level,
  { tone: 'green' | 'sky' | 'violet'; text: string; soft: string; line: string; bar: string; fill: string; pill: string }
> = {
  new: {
    tone: 'green',
    text: 'text-easy',
    soft: 'bg-easy-soft',
    line: 'border-easy-line',
    bar: 'bg-easy-dot',
    fill: 'bg-emerald-fill',
    pill: 'bg-easy-soft text-easy',
  },
  some: {
    tone: 'sky',
    text: 'text-sky',
    soft: 'bg-sky-soft',
    line: 'border-sky-line',
    bar: 'bg-sky-dot',
    fill: 'bg-sky-fill',
    pill: 'bg-sky-soft text-sky',
  },
  experienced: {
    tone: 'violet',
    text: 'text-violet',
    soft: 'bg-violet-soft',
    line: 'border-violet-line',
    bar: 'bg-violet-dot',
    fill: 'bg-violet-fill',
    pill: 'bg-violet-soft text-violet',
  },
}
