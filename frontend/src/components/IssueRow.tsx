import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { Issue } from '../api/client'
import { compactNumber, plainText, pluralComments, timeAgo } from '../lib/format'
import { LEVEL_INFO } from '../lib/levels'
import { DifficultyMeter } from './DifficultyMeter'
import { ArrowRightIcon, CommentIcon, StarIcon } from './icons'

const MAX_LABELS = 3
const HIDDEN_LABELS = new Set(['good first issue', 'help wanted']) // every result has one; they add nothing

/** One issue as a row in a list. `note` is an extra line, e.g. why it was recommended.
 *  `index` staggers the rows' entrance slightly, so a page of results settles in rather than pops. */
export const IssueRow = ({ issue, note, index = 0 }: { issue: Issue; note?: ReactNode; index?: number }) => {
  const { repo } = issue
  const { health } = issue.score_breakdown
  const labels = issue.labels.filter((l) => !HIDDEN_LABELS.has(l.toLowerCase()))
  const extraLabels = labels.length - MAX_LABELS
  const excerpt = issue.body_excerpt ? plainText(issue.body_excerpt) : ''

  return (
    <li
      className="group relative animate-enter border-b border-rule last:border-b-0"
      style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}
    >
      <div className="-mx-3 grid gap-x-8 gap-y-3 rounded-xl px-3 py-5 transition-colors group-hover:bg-well/60 sm:-mx-4 sm:grid-cols-[1fr_auto] sm:px-4">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noreferrer"
              className="relative z-10 font-medium text-body transition-colors hover:text-ink hover:underline"
            >
              {repo.full_name}
            </a>
            <Dot />
            <span className="inline-flex items-center gap-1 tabular-nums">
              <StarIcon className="size-3.5" />
              {compactNumber(repo.stars)}
              <span className="sr-only">stars</span>
            </span>
            {repo.language && (
              <>
                <Dot />
                <span>{repo.language}</span>
              </>
            )}
            {health.score !== null && (
              <>
                <Dot />
                <span title={`Repo health, from: ${health.reasons.join('; ')}`} className="tabular-nums">
                  Health {health.score}
                </span>
              </>
            )}
          </p>

          <h2 className="mt-1.5 text-base leading-snug font-medium text-pretty text-ink sm:text-[17px]">
            {/* fromSearch lets the brief's back link return to these exact results.
                The ::after makes the whole row clickable without nesting links. */}
            <Link to={`/issues/${issue.id}`} state={{ fromSearch: true }} className="after:absolute after:inset-0">
              {issue.title}
            </Link>
          </h2>

          {excerpt && <p className="mt-1.5 line-clamp-2 max-w-[72ch] text-sm leading-relaxed text-muted">{excerpt}</p>}

          {labels.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Labels">
              {labels.slice(0, MAX_LABELS).map((label) => (
                <li key={label} className="rounded-md border border-rule px-1.5 py-px text-xs text-muted">
                  {label}
                </li>
              ))}
              {extraLabels > 0 && <li className="px-1 py-px text-xs text-muted">+{extraLabels}</li>}
            </ul>
          )}
          {note}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted sm:min-w-36 sm:flex-col sm:items-end sm:text-right">
          <DifficultyMeter label={issue.difficulty_label} reasons={issue.score_breakdown.difficulty.reasons} />
          {issue.level && <span>{LEVEL_INFO[issue.level].short}</span>}
          <span>Updated {timeAgo(issue.updated_at)}</span>
          <span className="inline-flex items-center gap-1">
            <CommentIcon className="size-3.5" />
            {pluralComments(issue.comments_count)}
          </span>
          <ArrowRightIcon
            aria-hidden="true"
            className="hidden size-4 -translate-x-1 text-ink opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 sm:mt-auto sm:block"
          />
        </div>
      </div>
    </li>
  )
}

const Dot = () => (
  <span aria-hidden="true" className="text-faint">
    ·
  </span>
)
