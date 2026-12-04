import type { ReactNode } from 'react'
import { Link } from 'react-router'

import type { Issue } from '../api/client'
import { compactNumber, plainText, pluralComments, timeAgo } from '../lib/format'
import { KIND_ICON } from '../lib/icons-map'
import { LanguageDot } from '../lib/languages'
import { LEVEL_INFO, LEVEL_LOOK, kindLabel } from '../lib/levels'
import { DifficultyMeter } from './DifficultyMeter'
import { CommentIcon, StarIcon } from './icons'
import { breakAnywhere, card, cardHover } from './ui'
import { HealthRing, RepoAvatar } from './Visuals'

const MAX_LABELS = 2
const HIDDEN_LABELS = new Set(['good first issue', 'help wanted']) // every result has one; they add nothing

/** One issue as a card. `note` is an extra line (e.g. why it was recommended), `badge` sits by the
 *  repo name (e.g. a match score). One column that wraps, so it reads the same on a phone. */
export const IssueRow = ({
  issue,
  note,
  badge,
  index = 0,
}: {
  issue: Issue
  note?: ReactNode
  badge?: ReactNode
  index?: number
}) => {
  const { repo } = issue
  const { health } = issue.score_breakdown
  const labels = issue.labels.filter((l) => !HIDDEN_LABELS.has(l.toLowerCase()))
  const extraLabels = labels.length - MAX_LABELS
  const excerpt = issue.body_excerpt ? plainText(issue.body_excerpt) : ''
  const KindIcon = issue.kind ? KIND_ICON[issue.kind] : null

  return (
    <li
      className={`group relative animate-enter ${card} ${cardHover} p-4 sm:p-5`}
      style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
    >
      <div className="flex min-w-0 items-center gap-2.5 text-[13px] text-muted">
        <RepoAvatar fullName={repo.full_name} className="size-6 rounded-md sm:size-7" />
        <a
          href={repo.html_url}
          target="_blank"
          rel="noreferrer"
          className="relative z-10 min-w-0 truncate font-medium text-body hover:text-brand hover:underline"
        >
          {repo.full_name}
        </a>
        {badge}
        <span className="ml-auto hidden shrink-0 sm:inline">Updated {timeAgo(issue.updated_at)}</span>
      </div>

      <h2 className={`mt-2.5 text-base leading-snug font-semibold text-pretty text-ink sm:text-[17px] ${breakAnywhere}`}>
        {/* fromSearch lets the brief's back link return to these exact results.
            The ::after makes the whole card clickable without nesting links. */}
        <Link
          to={`/issues/${issue.id}`}
          state={{ fromSearch: true }}
          className="after:absolute after:inset-0 after:rounded-xl group-hover:text-brand"
        >
          {issue.title}
        </Link>
      </h2>

      {excerpt && (
        <p className={`mt-1.5 line-clamp-2 max-w-[80ch] text-sm leading-relaxed text-muted ${breakAnywhere}`}>{excerpt}</p>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <DifficultyMeter label={issue.difficulty_label} reasons={issue.score_breakdown.difficulty.reasons} />
        {issue.level && (
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${LEVEL_LOOK[issue.level].pill}`}>
            {LEVEL_INFO[issue.level].short}
          </span>
        )}
        {issue.kind && KindIcon && (
          <span className="inline-flex items-center gap-1 rounded-full border border-rule px-2.5 py-0.5 text-xs font-medium text-body">
            <KindIcon className="size-3.5 text-muted" />
            {kindLabel(issue.kind)}
          </span>
        )}
        {labels.length > 0 && (
          <ul className="contents" aria-label="Labels">
            {labels.slice(0, MAX_LABELS).map((l) => (
              <li key={l} className={`max-w-full truncate rounded-full border border-rule px-2.5 py-0.5 text-xs text-muted ${breakAnywhere}`}>
                {l}
              </li>
            ))}
            {extraLabels > 0 && <li className="text-xs text-muted">+{extraLabels}</li>}
          </ul>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-rule pt-3 text-xs text-muted">
        {repo.language && (
          <span className="inline-flex items-center gap-1.5">
            <LanguageDot name={repo.language} />
            {repo.language}
          </span>
        )}
        <span className="inline-flex items-center gap-1 tabular-nums">
          <StarIcon className="size-3.5" />
          {compactNumber(repo.stars)}
          <span className="sr-only">stars</span>
        </span>
        {health.score !== null && (
          <span className="inline-flex items-center gap-1.5" title={`Repo health, from: ${health.reasons.join('; ')}`}>
            <HealthRing score={health.score} size={14} stroke={2.5} showNumber={false} />
            <span className="tabular-nums">Health {health.score}</span>
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <CommentIcon className="size-3.5" />
          {pluralComments(issue.comments_count)}
        </span>
        <span className="sm:hidden">Updated {timeAgo(issue.updated_at)}</span>
      </div>
      {note}
    </li>
  )
}
