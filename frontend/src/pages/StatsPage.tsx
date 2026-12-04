import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { api, type Stats } from '../api/client'
import { ArrowRightIcon } from '../components/icons'
import { Notice } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { btnPrimary, btnSecondary, pageLead, pageTitle, sectionTitle, textLink } from '../components/ui'
import { compactNumber, formatDate, timeAgo } from '../lib/format'
import { LEVEL_INFO, isLevel } from '../lib/levels'

const EVAL_URL = 'https://github.com/Shadab-4123/FirstPR/blob/main/ml/EVAL.md'

/** Public numbers: what's indexed, how fresh it is, and how good the size estimate is. */
export const StatsPage = () => {
  const stats = useQuery({ queryKey: ['stats'], queryFn: api.stats, staleTime: 60_000 })

  return (
    <PageLayout>
      <h1 className={pageTitle}>FirstPR in numbers</h1>
      <p className={pageLead}>
        What's in the index, how fresh it is, and how well the size estimate holds up on issues it never saw.
      </p>
      {stats.isPending ? (
        <div aria-hidden="true" className="mt-12 grid gap-4 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24" />
          ))}
        </div>
      ) : stats.isError ? (
        <div className="mt-12">
          <Notice
            alert
            title="Stats couldn't be loaded."
            action={
              <button type="button" onClick={() => stats.refetch()} className={btnPrimary}>
                Try again
              </button>
            }
          />
        </div>
      ) : (
        <StatsBody stats={stats.data} />
      )}
    </PageLayout>
  )
}

const StatsBody = ({ stats }: { stats: Stats }) => {
  const hidden = (stats.hidden_by_reason ?? []).reduce((sum, r) => sum + r.count, 0)
  return (
    <>
      <dl className="mt-12 grid grid-cols-2 overflow-hidden rounded-2xl border border-rule md:grid-cols-4">
        <Tile term="Free to pick up now" value={stats.issues_available} note="Open, unassigned, no PR" accent />
        <Tile term="Issues tracked" value={stats.issues_indexed} note="Everything in the index" />
        <Tile term="Repositories" value={stats.repos_indexed} note="In the index" />
        <Tile term="Hidden as taken or closed" value={hidden} note="Found by the daily re-check" />
      </dl>
      <Freshness stats={stats} />
      {stats.model && <ModelSection model={stats.model} scored={stats.model_scored ?? 0} available={stats.issues_available} />}
      <IndexSection stats={stats} />
      <section className="mt-16 flex flex-col gap-5 rounded-2xl border border-rule p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-lg font-semibold tracking-tight text-ink">Read how the size estimate was tested</p>
          <p className="mt-1 max-w-prose text-sm text-muted">
            The evaluation explains the data, the time-based split, both baselines and where the model goes wrong.
          </p>
        </div>
        <a href={EVAL_URL} target="_blank" rel="noreferrer" className={btnSecondary}>
          Read the evaluation
          <ArrowRightIcon />
        </a>
      </section>
    </>
  )
}

const Tile = ({ term, value, note, accent = false }: { term: string; value: number; note: string; accent?: boolean }) => (
  <div className="border-rule p-5 sm:p-6 [&:nth-child(-n+2)]:border-b md:[&:nth-child(-n+2)]:border-b-0 [&:nth-child(odd)]:border-r md:[&:not(:last-child)]:border-r">
    <dt className="text-xs font-medium text-muted">{term}</dt>
    <dd
      className={`mt-3 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl ${accent ? 'text-open' : 'text-ink'}`}
      title={value.toLocaleString()}
    >
      {value >= 10_000 ? compactNumber(value) : value.toLocaleString()}
    </dd>
    <dd className="mt-1 text-xs text-muted">{note}</dd>
  </div>
)

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="mt-16">
    <h2 id={id} className={sectionTitle}>
      {title}
    </h2>
    {children}
  </section>
)

const Freshness = ({ stats }: { stats: Stats }) => {
  const runs = stats.recent_runs ?? []
  const finished = (run: NonNullable<Stats['last_sync']>) => timeAgo(run.finished_at ?? run.started_at)
  return (
    <Section id="fresh" title="How fresh the data is">
      <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-body">
        <span>
        {stats.last_sync ? <>New issues were last fetched {finished(stats.last_sync)}</> : 'No sync has finished yet'}
        {stats.last_recheck && <>, and stored issues were re-checked {finished(stats.last_recheck)}</>}.{' '}
        <span className="text-muted">
          Both run every day at 02:30 UTC. The re-check hides issues someone has claimed, been assigned or opened a
          pull request for.
        </span>
        </span>
      </p>
      {runs.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Recent runs, newest first</caption>
            <thead className="border-b border-rule text-xs text-muted">
              <tr>
                <th scope="col" className="py-2.5 pr-4 font-medium">Started</th>
                <th scope="col" className="py-2.5 pr-4 font-medium">Job</th>
                <th scope="col" className="py-2.5 pr-4 font-medium">Result</th>
                <th scope="col" className="py-2.5 pr-4 text-right font-medium">Issues</th>
                <th scope="col" className="hidden py-2.5 pr-4 text-right font-medium sm:table-cell">Took</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.started_at + run.kind} className="border-b border-rule last:border-b-0">
                  <td className="py-3 pr-4 whitespace-nowrap text-muted" title={new Date(run.started_at).toLocaleString()}>
                    {timeAgo(run.started_at)}
                  </td>
                  <td className="py-3 pr-4">{run.kind === 'recheck' ? 'Re-check' : 'Fetch new'}</td>
                  <td className="py-3 pr-4">
                    <RunStatus status={run.status} />
                  </td>
                  <td className="py-3 pr-4 text-right text-muted tabular-nums">
                    {run.kind === 'recheck'
                      ? `${run.issues_seen?.toLocaleString()} checked, ${run.issues_upserted.toLocaleString()} changed`
                      : `${run.issues_upserted.toLocaleString()} saved`}
                  </td>
                  <td className="hidden py-3 text-right text-muted tabular-nums sm:table-cell">{duration(run.started_at, run.finished_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Section>
  )
}

/** Status is said in words, with color only as a second cue. */
const RunStatus = ({ status }: { status: string }) => {
  const look: Record<string, [string, string]> = {
    succeeded: ['✓ Succeeded', 'text-open'],
    failed: ['✕ Failed', 'text-hard'],
    running: ['… Running', 'text-muted'],
  }
  const [label, color] = look[status] ?? [status, 'text-muted']
  return <span className={`text-[13px] font-medium whitespace-nowrap ${color}`}>{label}</span>
}

const duration = (start: string, end: string | null | undefined): string => {
  if (!end) return '–'
  const minutes = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60_000)
  return minutes < 1 ? '< 1 min' : minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}

const pct = (x: number) => `${Math.round(x * 100)}%`

const ModelSection = ({
  model,
  scored,
  available,
}: {
  model: NonNullable<Stats['model']>
  scored: number
  available: number
}) => {
  const methods = [
    { name: 'Our model', scores: model.model, ours: true },
    { name: 'Simple formula (before the model)', scores: model.heuristic, ours: false },
    { name: `Always guess "${model.majority_predicts}"`, scores: model.majority, ours: false },
  ]
  return (
    <Section id="model" title="How good is the size estimate?">
      <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-body">
        Tested on {model.test_examples.toLocaleString()} real issues closed between{' '}
        {formatDate(model.test_period[0])} and {formatDate(model.test_period[1])}, all newer than anything the model
        learned from ({model.examples_used.toLocaleString()} issues in total). The answer for each was the size of
        the pull request that fixed it.
      </p>
      <div className="mt-8 grid gap-10 md:grid-cols-3">
        <MetricBars
          title="Right size"
          note="Higher is better"
          rows={methods.map((m) => ({ label: m.name, value: m.scores.accuracy, strong: m.ours }))}
        />
        <MetricBars
          title="Balanced score (macro F1)"
          note="Higher is better; fair to all three sizes"
          rows={methods.map((m) => ({ label: m.name, value: m.scores.macro_f1, strong: m.ours }))}
        />
        <MetricBars
          title="Badly wrong"
          note="Lower is better: easy called hard, or hard called easy"
          rows={methods.map((m) => ({ label: m.name, value: m.scores.severe_error_rate, strong: m.ours }))}
        />
      </div>
      <p className="mt-8 max-w-prose text-sm leading-relaxed text-muted">
        When the model is confident (about {pct(model.share_confident)} of issues), it's right{' '}
        {pct(model.accuracy_when_confident)} of the time. It currently sizes {scored.toLocaleString()} of the{' '}
        {available.toLocaleString()} free issues; the rest use the simple formula until their full text is fetched.
        Trained {formatDate(model.trained_at)}.{' '}
        <a href={EVAL_URL} target="_blank" rel="noreferrer" className={textLink}>
          Full evaluation
        </a>
        .
      </p>
    </Section>
  )
}

/** A few labelled bars on a fixed 0–100% scale, so lengths compare honestly. */
const MetricBars = ({
  title,
  note,
  rows,
}: {
  title: string
  note: string
  rows: { label: string; value: number; strong: boolean }[]
}) => (
  <figure>
    <figcaption>
      <span className="text-sm font-medium text-ink">{title}</span>
      <span className="block text-xs text-muted">{note}</span>
    </figcaption>
    <ul className="mt-4 space-y-3.5">
      {rows.map((row) => (
        <li key={row.label} title={`${row.label}: ${pct(row.value)}`}>
          <div className="flex justify-between gap-3 text-sm">
            <span className={row.strong ? 'font-medium text-ink' : 'text-muted'}>{row.label}</span>
            <span className={`tabular-nums ${row.strong ? 'font-medium text-ink' : 'text-muted'}`}>{pct(row.value)}</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-well">
            <div
              className={`h-full origin-left animate-[grow_0.9s_var(--ease-out)_both] rounded-full ${row.strong ? 'bg-ink' : 'bg-ink/30'}`}
              style={{ width: `${Math.max(row.value * 100, 0.5)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  </figure>
)

const HIDDEN_LABELS: Record<string, string> = {
  closed: 'Closed on GitHub',
  assigned: 'Assigned to someone',
  linked_pr: 'Pull request already open',
  claimed_in_comments: 'Claimed in the comments',
  label_removed: 'Label removed',
}

const IndexSection = ({ stats }: { stats: Stats }) => (
  <Section id="index" title="What's in the index">
    <div className="mt-8 grid gap-10 md:grid-cols-3">
      <CountBars
        title="Free issues by level"
        rows={(stats.by_level ?? []).map((f) => ({
          label: isLevel(f.value) ? LEVEL_INFO[f.value].title : f.value,
          count: f.count,
        }))}
      />
      <CountBars title="Free issues by language" rows={(stats.by_language ?? []).map((f) => ({ label: f.value, count: f.count }))} />
      <CountBars
        title="Why issues are hidden"
        rows={(stats.hidden_by_reason ?? []).map((f) => ({ label: HIDDEN_LABELS[f.value] ?? f.value, count: f.count }))}
      />
    </div>
  </Section>
)

/** Counts as bars scaled to the largest row; the number is always printed. */
const CountBars = ({ title, rows }: { title: string; rows: { label: string; count: number }[] }) => {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <figure>
      <figcaption className="text-sm font-medium text-ink">{title}</figcaption>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nothing yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li key={row.label} title={`${row.label}: ${row.count.toLocaleString()}`}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-body">{row.label}</span>
                <span className="tabular-nums text-muted">{row.count.toLocaleString()}</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-well">
                <div
                  className="h-full origin-left animate-[grow_0.9s_var(--ease-out)_both] rounded-full bg-ink"
                  style={{ width: `${(row.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}
