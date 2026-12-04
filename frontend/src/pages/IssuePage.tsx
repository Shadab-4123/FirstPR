import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import Markdown from 'react-markdown'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import remarkGfm from 'remark-gfm'

import { ApiError, api, type IssueDetail } from '../api/client'
import { DifficultyMeter } from '../components/DifficultyMeter'
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, StarIcon } from '../components/icons'
import { OpenOnGitHub } from '../components/OpenOnGitHub'
import { Notice } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { TrackIssue } from '../components/TrackIssue'
import { btnPrimary, chip, label, sectionTitle, textLink } from '../components/ui'
import { UNAVAILABLE_REASONS, authorRole, compactNumber, formatDate, pluralComments, timeAgo } from '../lib/format'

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
      <div className="mt-6">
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
    '-ml-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-sm text-muted transition-colors hover:bg-well hover:text-ink'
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
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
        <a href={repo.html_url} target="_blank" rel="noreferrer" className="font-medium text-body hover:text-ink hover:underline">
          {repo.full_name}
        </a>
        {repo.language && (
          <>
            <span aria-hidden="true" className="text-faint">·</span>
            <span>{repo.language}</span>
          </>
        )}
        <span aria-hidden="true" className="text-faint">·</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <StarIcon className="size-3.5" />
          {compactNumber(repo.stars)}
          <span className="sr-only">stars</span>
        </span>
      </p>
      <h1 className="mt-3 max-w-[30ch] text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.025em] text-pretty text-ink sm:text-[2.5rem]">
        {issue.title} <span className="font-normal text-muted">#{issue.number}</span>
      </h1>
      <p className="mt-4 text-sm text-muted">
        Opened {timeAgo(issue.created_at)}
        {author && ` by ${author}`} · last activity {timeAgo(issue.updated_at)}
      </p>

      <AvailabilityNote issue={issue} />

      {/* Phones: actions, then the description, then the facts. Wide screens: description on the
          left; actions and facts in a column on the right that stays in view. */}
      <div className="mt-10 grid items-start gap-x-14 gap-y-10 lg:grid-cols-[1fr_19rem]">
        <div className="space-y-8 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1">
          <div className="space-y-3">
            <OpenOnGitHub url={issue.html_url} />
            <TrackIssue issueId={issue.id} />
          </div>

          <aside aria-labelledby="glance">
            <h2 id="glance" className="text-sm font-medium text-ink">
              Issue facts
            </h2>
            <dl className="mt-3 divide-y divide-rule border-y border-rule">
              <Fact term="Raised">
                {formatDate(issue.created_at)} <span className="text-muted">({timeAgo(issue.created_at)})</span>
              </Fact>
              <Fact term="Discussion">{pluralComments(issue.comments_count)}</Fact>
              <Fact term="Estimated size">
                <DifficultyMeter label={issue.difficulty_label} reasons={scores.difficulty.reasons} />
                <Reasons items={scores.difficulty.reasons} />
                <ConfidenceNote difficulty={scores.difficulty} />
              </Fact>
              {scores.health.score !== null && (
                <Fact term="Repo health">
                  <HealthBar score={scores.health.score} />
                  <Points items={scores.health.reasons} />
                </Fact>
              )}
              {issue.labels.length > 0 && (
                <Fact term="Labels">
                  <ul className="flex flex-wrap gap-1.5">
                    {issue.labels.map((l) => (
                      <li key={l} className={chip}>
                        {l}
                      </li>
                    ))}
                  </ul>
                </Fact>
              )}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Size is estimated from the issue text by a model trained on 2,633 past issues. On 658 newer ones it was
              right about 4 times in 10, and mixed up easy and hard about 1 time in 7.{' '}
              <a href={EVAL_URL} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                How it was tested
              </a>
              . Health comes from a simple formula. Treat both as hints, not promises.
            </p>
          </aside>
        </div>

        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="about">
            <h2 id="about" className={sectionTitle}>
              What this issue is about
            </h2>
            {issue.body.trim() ? (
              <IssueBody markdown={issue.body} />
            ) : (
              <p className="mt-4 text-muted">The author didn't write a description. The title is all there is.</p>
            )}
            {issue.body_truncated && (
              <p className="mt-6 text-sm text-muted">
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
      <div className="mt-6 flex items-start gap-3 rounded-xl bg-open-soft px-4 py-3.5">
        <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-open-dot" />
        <p className="text-sm leading-relaxed text-body">
          <strong className="font-medium text-open">Still open and unclaimed.</strong> Nobody is assigned, and there's no
          open pull request for it.{checked}
        </p>
      </div>
    )
  }
  const reason = UNAVAILABLE_REASONS[issue.unavailable_reason ?? ''] ?? 'Someone may already be working on it.'
  return (
    <div className="mt-6 flex items-start gap-3 rounded-xl bg-warn-soft px-4 py-3.5">
      <AlertIcon className="mt-0.5 size-4 text-medium" />
      <p className="text-sm leading-relaxed text-body">
        <strong className="font-medium text-medium">Probably taken.</strong> {reason}
        {checked}
      </p>
    </div>
  )
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="py-3.5">
    <dt className={label}>{term}</dt>
    <dd className="mt-1.5 text-sm text-ink">{children}</dd>
  </div>
)

const Reasons = ({ items }: { items: string[] }) =>
  items.length > 0 && (
    <ul className="mt-2 space-y-0.5 text-xs text-muted">
      {items.map((reason) => (
        <li key={reason}>{reason}</li>
      ))}
    </ul>
  )

const HealthBar = ({ score }: { score: number }) => (
  <div className="flex items-center gap-3">
    <div className="h-1 flex-1 overflow-hidden rounded-full bg-well" aria-hidden="true">
      <div className="h-full origin-left animate-[grow_0.8s_var(--ease-out)_both] rounded-full bg-ink" style={{ width: `${score}%` }} />
    </div>
    <span className="text-sm font-medium text-ink tabular-nums">
      {score}
      <span className="text-muted">/100</span>
    </span>
  </div>
)

/** "last push 9 days ago (+40)" → the reason on the left, its points on the right. */
const Points = ({ items }: { items: string[] }) => (
  <ul className="mt-2.5 space-y-1 text-xs">
    {items.map((reason) => {
      const match = reason.match(/^(.*) \((\+\d+)\)$/)
      return (
        <li key={reason} className="flex justify-between gap-3">
          <span className="text-muted">{match ? match[1] : reason}</span>
          {match && <span className="text-ink tabular-nums">{match[2]}</span>}
        </li>
      )
    })}
  </ul>
)

const NEXT_STEPS = [
  ['Read the comments on GitHub', 'The plan may have changed since the issue was written.'],
  ['Look for a CONTRIBUTING file', 'It has the repo’s setup steps and style rules.'],
  ['Ask before you start', 'Comment that you’d like to work on it, and wait for a maintainer to say yes.'],
] as const

const NextSteps = () => (
  <section aria-labelledby="next" className="mt-14 border-t border-rule pt-8">
    <h2 id="next" className={sectionTitle}>
      Before you start coding
    </h2>
    <ol className="mt-5 grid gap-6 sm:grid-cols-3">
      {NEXT_STEPS.map(([title, text], i) => (
        <li key={title}>
          <span className="text-sm text-muted tabular-nums">{i + 1}.</span>
          <p className="mt-1.5 text-sm font-medium text-ink">{title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
        </li>
      ))}
    </ol>
  </section>
)

const GuideCallout = () => (
  <Link
    to="/guide"
    className="group mt-10 flex items-center justify-between gap-4 rounded-xl border border-rule px-5 py-4 transition-colors hover:border-rule-strong hover:bg-well/50"
  >
    <span>
      <span className="block text-sm font-medium text-ink">New to forks, branches and pull requests?</span>
      <span className="block text-sm text-muted">The guide walks through it in six short steps.</span>
    </span>
    <ArrowRightIcon className="size-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
  </Link>
)

/**
 * Issue text is written by anyone on GitHub, so it's rendered as markdown only:
 * react-markdown never runs raw HTML. Images are dropped (alt text kept) so a
 * brief stays light and doesn't load third-party trackers.
 */
const IssueBody = ({ markdown }: { markdown: string }) => (
  <div
    className="mt-5 max-w-[70ch] space-y-4 text-[15px] leading-[1.7] break-words text-body
      [&_a]:text-ink [&_a]:underline [&_a]:decoration-rule-strong [&_a]:underline-offset-2 hover:[&_a]:decoration-ink
      [&_blockquote]:border-l-2 [&_blockquote]:border-rule-strong [&_blockquote]:pl-4 [&_blockquote]:text-muted
      [&_code]:rounded [&_code]:bg-well [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-ink
      [&_h1]:pt-2 [&_h1]:text-base [&_h1]:font-semibold [&_h1]:text-ink
      [&_h2]:pt-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-ink
      [&_h3]:pt-1 [&_h3]:font-semibold [&_h3]:text-ink [&_h4]:font-semibold
      [&_hr]:border-rule
      [&_li]:mt-1 [&_li]:marker:text-faint [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6
      [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-rule [&_pre]:bg-code [&_pre]:p-4 [&_pre]:text-[13px] [&_pre]:leading-relaxed
      [&_pre_code]:bg-transparent [&_pre_code]:p-0
      [&_table]:block [&_table]:overflow-x-auto [&_table]:text-sm [&_td]:border [&_td]:border-rule [&_td]:px-2.5 [&_td]:py-1
      [&_th]:border [&_th]:border-rule [&_th]:px-2.5 [&_th]:py-1 [&_th]:text-left"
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
      {markdown}
    </Markdown>
  </div>
)

const IssueSkeleton = () => (
  <div aria-hidden="true" className="space-y-4">
    <div className="skeleton h-3.5 w-48" />
    <div className="skeleton h-9 w-3/4" />
    <div className="skeleton h-4 w-64" />
    <div className="skeleton mt-6 h-12 w-full" />
    <div className="mt-10 space-y-3">
      {[90, 100, 80, 95, 60].map((w) => (
        <div key={w} className="skeleton h-3.5" style={{ width: `${w * 0.6}%` }} />
      ))}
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
