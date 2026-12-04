import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import Markdown from 'react-markdown'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import remarkGfm from 'remark-gfm'

import { ApiError, api, type IssueDetail } from '../api/client'
import { DifficultyMeter } from '../components/DifficultyMeter'
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BookIcon,
  CheckCircleIcon,
  CommentIcon,
  PulseIcon,
  StarIcon,
} from '../components/icons'
import { OpenOnGitHub } from '../components/OpenOnGitHub'
import { Notice } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { TrackIssue } from '../components/TrackIssue'
import { breakAnywhere, btnPrimary, card, iconTile, label, sectionTitle, TILE, textLink } from '../components/ui'
import { HealthRing, RepoAvatar } from '../components/Visuals'
import { UNAVAILABLE_REASONS, authorRole, compactNumber, formatDate, pluralComments, timeAgo } from '../lib/format'
import { LanguageDot } from '../lib/languages'
import { LEVEL_INFO, LEVEL_LOOK } from '../lib/levels'

/** A one-page brief on an issue, so you can decide before diving into GitHub. */
export const IssuePage = () => {
  const id = Number(useParams().id)
  const issue = useQuery({
    queryKey: ['issue', id],
    queryFn: () => api.getIssue(id),
    enabled: Number.isInteger(id) && id > 0,
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 1,
  })

  return (
    <PageLayout>
      <BackLink />
      <div className="mt-3">
        {issue.isPending ? (
          <IssueSkeleton />
        ) : issue.isError ? (
          <IssueError error={issue.error} onRetry={() => issue.refetch()} />
        ) : (
          <IssueBrief issue={issue.data} />
        )}
      </div>
    </PageLayout>
  )
}

/** Back to the exact search you came from (filters and scroll), or to the start. */
const BackLink = () => {
  const navigate = useNavigate()
  const cameFromSearch = useLocation().state?.fromSearch === true
  const className =
    '-ml-2 inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted transition-colors hover:bg-well hover:text-ink'
  return cameFromSearch ? (
    <button type="button" onClick={() => navigate(-1)} className={className}>
      ← Back to results
    </button>
  ) : (
    <Link to="/" className={className}>
      <ArrowLeftIcon /> Browse issues
    </Link>
  )
}

const IssueBrief = ({ issue }: { issue: IssueDetail }) => {
  const { repo, score_breakdown: scores } = issue
  const author = authorRole(issue.author_association)

  return (
    <article>
      <header className="animate-enter">
        <a
          href={repo.html_url}
          target="_blank"
          rel="noreferrer"
          className="group inline-flex max-w-full items-center gap-2.5 text-sm"
        >
          <RepoAvatar fullName={repo.full_name} className="size-7 rounded-md" />
          <span className="truncate font-medium text-body group-hover:text-brand group-hover:underline">{repo.full_name}</span>
          {repo.language && (
            <span className="hidden shrink-0 items-center gap-1.5 text-muted sm:inline-flex">
              <LanguageDot name={repo.language} />
              {repo.language}
            </span>
          )}
          <span className="inline-flex shrink-0 items-center gap-1 text-muted tabular-nums">
            <StarIcon className="size-3.5" />
            {compactNumber(repo.stars)}
            <span className="sr-only">stars</span>
          </span>
        </a>
        <h1
          className={`mt-3 max-w-4xl text-2xl leading-tight font-semibold tracking-[-0.015em] text-pretty text-ink sm:text-[2rem] ${breakAnywhere}`}
        >
          {issue.title} <span className="font-normal text-muted">#{issue.number}</span>
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <DifficultyMeter label={issue.difficulty_label} reasons={scores.difficulty.reasons} />
          {issue.level && (
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${LEVEL_LOOK[issue.level].pill}`}>
              {LEVEL_INFO[issue.level].short}
            </span>
          )}
          <span>
            Opened {timeAgo(issue.created_at)}
            {author && ` by ${author}`} · {pluralComments(issue.comments_count)}
          </span>
        </div>
      </header>

      <AvailabilityNote issue={issue} />

      {/* Phones: actions, then the description, then the facts. Wide screens: description on the
          left; actions and facts in a column on the right that stays in view. */}
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-6">
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1">
          <div className={`${card} space-y-3 p-4`}>
            <OpenOnGitHub url={issue.html_url} />
            <p className="text-xs leading-relaxed text-muted">Read the comments on GitHub and ask before you start.</p>
          </div>
          <TrackIssue issueId={issue.id} />

          <aside aria-labelledby="glance" className={`${card} p-5`}>
            <h2 id="glance" className="font-semibold text-ink">
              Issue facts
            </h2>
            <dl className="mt-4 space-y-4">
              <Fact term="Estimated size">
                <DifficultyMeter label={issue.difficulty_label} reasons={scores.difficulty.reasons} />
                <Reasons items={scores.difficulty.reasons} />
                <ConfidenceNote difficulty={scores.difficulty} />
              </Fact>
              {scores.health.score !== null && (
                <Fact term="Repo health">
                  <div className="flex items-center gap-3">
                    <HealthRing score={scores.health.score} size={48} stroke={5} />
                    <p className="text-sm leading-snug text-muted">
                      <span className="block font-medium text-ink">{healthWord(scores.health.score)}</span>
                      Will someone review your PR?
                    </p>
                  </div>
                  <Points items={scores.health.reasons} />
                </Fact>
              )}
              <Fact term="Raised">
                {formatDate(issue.created_at)} <span className="text-muted">({timeAgo(issue.created_at)})</span>
              </Fact>
              <Fact term="Last activity">{timeAgo(issue.updated_at)}</Fact>
              {issue.labels.length > 0 && (
                <Fact term="Labels">
                  <ul className="flex flex-wrap gap-1.5">
                    {issue.labels.map((l) => (
                      <li key={l} className={`rounded-full border border-rule px-2.5 py-0.5 text-xs text-body ${breakAnywhere}`}>
                        {l}
                      </li>
                    ))}
                  </ul>
                </Fact>
              )}
            </dl>
            <p className="mt-5 border-t border-rule pt-4 text-xs leading-relaxed text-muted">
              Size is estimated from the issue text by a model trained on 2,633 past issues. On 658 newer ones it was
              right about 4 times in 10, and mixed up easy and hard about 1 time in 7.{' '}
              <a href={EVAL_URL} target="_blank" rel="noreferrer" className={textLink}>
                How it was tested
              </a>
              . Health comes from a simple formula. Treat both as hints, not promises.
            </p>
          </aside>
        </div>

        <div className="min-w-0 space-y-5 lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="about" className={`${card} p-5 sm:p-7`}>
            <h2 id="about" className={sectionTitle}>
              What this issue is about
            </h2>
            {issue.body.trim() ? (
              <IssueBody markdown={issue.body} />
            ) : (
              <p className="mt-4 text-muted">The author didn't write a description. The title is all there is.</p>
            )}
            {issue.body_truncated && (
              <p className="mt-6 border-t border-rule pt-4 text-sm text-muted">
                The description continues on{' '}
                <a href={issue.html_url} target="_blank" rel="noreferrer" className={textLink}>
                  GitHub
                </a>
                .
              </p>
            )}
          </section>
          <NextSteps />
          <GuideCallout />
        </div>
      </div>
    </article>
  )
}

const healthWord = (score: number) =>
  score >= 70 ? 'Healthy, active repo' : score >= 40 ? 'Somewhat active' : 'Quiet repo'

const EVAL_URL = 'https://github.com/Shadab-4123/FirstPR/blob/main/ml/EVAL.md'

/** Numbers from ml/EVAL.md: right 61% of the time when confident, 38% otherwise. */
const ConfidenceNote = ({ difficulty }: { difficulty: IssueDetail['score_breakdown']['difficulty'] }) => {
  const note = (text: string) => <p className="mt-2 text-xs leading-relaxed text-muted">{text}</p>
  if (difficulty.method !== 'model_v1' || difficulty.confidence === null || difficulty.confidence === undefined) {
    return note("Rough guess from a simple formula. Our model hasn't scored this one yet.")
  }
  return difficulty.confidence >= 0.6
    ? note('Fairly confident: estimates like this are right about 6 times in 10.')
    : note('Low confidence: estimates like this are right about 4 times in 10.')
}

const AvailabilityNote = ({ issue }: { issue: IssueDetail }) => {
  const checked = issue.last_checked_at ? ` We last checked ${timeAgo(issue.last_checked_at)}.` : ''
  if (issue.is_available) {
    return (
      <div className="mt-5 flex animate-enter items-start gap-3 rounded-xl border border-easy-line bg-easy-soft px-4 py-3.5">
        <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-easy" />
        <p className="text-sm leading-relaxed text-body">
          <strong className="font-semibold text-easy">Still open and unclaimed.</strong> Nobody is assigned, and there's no
          open pull request for it.{checked}
        </p>
      </div>
    )
  }
  const reason = UNAVAILABLE_REASONS[issue.unavailable_reason ?? ''] ?? 'Someone may already be working on it.'
  return (
    <div className="mt-5 flex animate-enter items-start gap-3 rounded-xl border border-medium-line bg-medium-soft px-4 py-3.5">
      <AlertIcon className="mt-0.5 size-5 shrink-0 text-medium" />
      <p className="text-sm leading-relaxed text-body">
        <strong className="font-semibold text-medium">Probably taken.</strong> {reason}
        {checked}
      </p>
    </div>
  )
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="border-t border-rule pt-4 first:border-t-0 first:pt-0">
    <dt className={label}>{term}</dt>
    <dd className="mt-2 text-sm text-ink">{children}</dd>
  </div>
)

const Reasons = ({ items }: { items: string[] }) =>
  items.length > 0 && (
    <ul className="mt-2.5 space-y-1 text-xs text-body">
      {items.map((reason) => (
        <li key={reason} className="flex items-start gap-1.5">
          <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-faint" />
          {reason}
        </li>
      ))}
    </ul>
  )

/** The most points each part of the health score can give (app/scoring/health.py). */
const HEALTH_PARTS: [RegExp, number, string][] = [
  [/push/, 40, 'bg-easy-dot'],
  [/stars/, 25, 'bg-medium-dot'],
  [/forks/, 15, 'bg-sky-dot'],
  [/contributing/, 20, 'bg-violet-dot'],
]

/** "last push 9 days ago (+40)" → the reason, its points, and a bar against that part's maximum. */
const Points = ({ items }: { items: string[] }) => (
  <ul className="mt-4 space-y-2.5 text-xs">
    {items.map((reason) => {
      const match = reason.match(/^(.*) \((\+\d+)\)$/)
      const part = HEALTH_PARTS.find(([pattern]) => pattern.test(reason))
      const points = match ? Number(match[2]) : 0
      return (
        <li key={reason}>
          <div className="flex justify-between gap-3">
            <span className="text-body">{match ? match[1] : reason}</span>
            {match && <span className="font-semibold text-ink tabular-nums">{match[2]}</span>}
          </div>
          {part && match && (
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-well" aria-hidden="true">
              <div
                className={`h-full origin-left animate-[grow_0.9s_var(--ease-out)_both] rounded-full ${part[2]}`}
                style={{ width: `${(points / part[1]) * 100}%` }}
              />
            </div>
          )}
        </li>
      )
    })}
  </ul>
)

const NEXT_STEPS = [
  ['Read the comments on GitHub', 'The plan may have changed since the issue was written.', CommentIcon, 'sky'],
  ['Look for a CONTRIBUTING file', 'It has the repo’s setup steps and style rules.', BookIcon, 'amber'],
  ['Ask before you start', 'Comment that you’d like to work on it, and wait for a maintainer to say yes.', PulseIcon, 'violet'],
] as const

const NextSteps = () => (
  <section aria-labelledby="next" className={`${card} p-5 sm:p-7`}>
    <h2 id="next" className={sectionTitle}>
      Before you start coding
    </h2>
    <ol className="mt-4 grid gap-3 sm:grid-cols-3">
      {NEXT_STEPS.map(([title, text, Icon, tone]) => (
        <li key={title} className="rounded-lg border border-rule p-4">
          <span className={`${iconTile} size-8 ${TILE[tone]}`}>
            <Icon className="size-4" />
          </span>
          <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
        </li>
      ))}
    </ol>
  </section>
)

const GuideCallout = () => (
  <Link
    to="/guide"
    className={`${card} group flex items-center gap-4 p-5 transition-colors hover:border-rule-strong hover:bg-well/50`}
  >
    <span className={`${iconTile} size-10 bg-brand-soft text-brand`}>
      <BookIcon className="size-5" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-semibold text-ink">New to forks, branches and pull requests?</span>
      <span className="block text-sm text-muted">The guide walks through it in six short steps.</span>
    </span>
    <ArrowRightIcon className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
  </Link>
)

/**
 * Issue text is written by anyone on GitHub, so it's rendered as markdown only:
 * react-markdown never runs raw HTML. Images are dropped (alt text kept) so a
 * brief stays light and doesn't load third-party trackers.
 */
/** Issue templates leave HTML comments ("<!-- describe the bug -->") that GitHub hides; hide them here too. */
const withoutComments = (markdown: string) => markdown.replace(/<!--[\s\S]*?(-->|$)/g, '')

const IssueBody = ({ markdown }: { markdown: string }) => (
  <div
    className="mt-5 max-w-[70ch] space-y-4 text-[15px] leading-[1.7] break-words text-body
      [&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2 [&_a]:[overflow-wrap:anywhere]
      [&_blockquote]:border-l-4 [&_blockquote]:border-rule-strong [&_blockquote]:pl-4 [&_blockquote]:text-muted
      [&_code]:rounded-md [&_code]:bg-well [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-ink
      [&_h1]:pt-2 [&_h1]:text-base [&_h1]:font-semibold [&_h1]:text-ink
      [&_h2]:pt-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-ink
      [&_h3]:pt-1 [&_h3]:font-semibold [&_h3]:text-ink [&_h4]:font-semibold
      [&_hr]:border-rule
      [&_li]:mt-1 [&_li]:marker:text-muted [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6
      [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-rule [&_pre]:bg-code [&_pre]:p-4 [&_pre]:text-[13px] [&_pre]:leading-relaxed [&_pre]:text-ink
      [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-ink
      [&_table]:block [&_table]:overflow-x-auto [&_table]:text-sm [&_td]:border [&_td]:border-rule [&_td]:px-2.5 [&_td]:py-1
      [&_th]:border [&_th]:border-rule [&_th]:bg-well [&_th]:px-2.5 [&_th]:py-1 [&_th]:text-left"
  >
    <Markdown
      remarkPlugins={[remarkGfm]}
      disallowedElements={['img']}
      unwrapDisallowed
      components={{
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noreferrer nofollow">
            {children}
          </a>
        ),
      }}
    >
      {withoutComments(markdown)}
    </Markdown>
  </div>
)

const IssueSkeleton = () => (
  <div aria-hidden="true" className="space-y-4">
    <div className="skeleton h-4 w-48" />
    <div className="skeleton h-8 w-3/4" />
    <div className="skeleton h-4 w-72" />
    <div className="skeleton h-14 w-full rounded-xl" />
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div className={`${card} space-y-3 p-7`}>
        {[90, 100, 80, 95, 60].map((w) => (
          <div key={w} className="skeleton h-3.5" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="skeleton h-56 rounded-xl" />
    </div>
  </div>
)

const IssueError = ({ error, onRetry }: { error: Error; onRetry: () => void }) => {
  const notFound = error instanceof ApiError && error.status === 404
  return (
    <Notice
      alert
      title={notFound ? "This issue isn't in FirstPR any more." : "This issue couldn't be loaded."}
      action={
        notFound ? (
          <Link to="/" className={btnPrimary}>
            Find another issue
          </Link>
        ) : (
          <button type="button" onClick={onRetry} className={btnPrimary}>
            Try again
          </button>
        )
      }
    >
      {notFound ? 'It may have been closed or deleted on GitHub.' : `${error.message} Try again in a moment.`}
    </Notice>
  )
}
