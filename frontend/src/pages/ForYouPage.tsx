import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'

import { api, signInUrl, type Level, type RecommendedPage, type SkillProfile } from '../api/client'
import { CheckIcon, MergeIcon, RefreshIcon, RepoIcon, TargetIcon } from '../components/icons'
import { IssueRow } from '../components/IssueRow'
import { Pagination } from '../components/Pagination'
import { ErrorState, Notice, ResultsSkeleton } from '../components/ResultStates'
import { PageLayout } from '../components/SiteHeader'
import { btnPrimary, btnSecondary, card, iconTile, label, pageLead, pageTitle, TILE, textLink } from '../components/ui'
import { scrollToTop, timeAgo } from '../lib/format'
import { LEVEL_ICON } from '../lib/icons-map'
import { languageColour } from '../lib/languageColour'
import { LanguageDot } from '../lib/languages'
import { LEVEL_INFO, LEVELS, isLevel } from '../lib/levels'
import { useMe } from '../lib/saved'

/** Open issues ranked by your languages and level, each saying why it's here. */
export const ForYouPage = () => {
  const me = useMe()
  return (
    <PageLayout>
      <header className="mb-6 animate-enter">
        <h1 className={pageTitle}>Picked for you</h1>
        <p className={pageLead}>Open, unclaimed issues ranked by the languages and experience your public GitHub shows.</p>
      </header>
      <div>{me.isPending ? <ResultsSkeleton /> : me.data ? <Recommendations /> : <SignedOut />}</div>
    </PageLayout>
  )
}

const Recommendations = () => {
  const [params, setParams] = useSearchParams()
  const levelParam = params.get('level')
  const level = levelParam && isLevel(levelParam) ? levelParam : undefined // undefined: your inferred level
  const page = Math.max(1, Number(params.get('page')) || 1)

  const result = useQuery({
    queryKey: ['recommended', level ?? 'auto', page],
    queryFn: () => api.recommended({ level, page }),
    placeholderData: keepPreviousData,
  })

  const update = (next: { level?: Level; page?: number }) => {
    const p = new URLSearchParams(params)
    if (next.level) p.set('level', next.level)
    if (next.page && next.page > 1) p.set('page', String(next.page))
    else p.delete('page')
    setParams(p)
    scrollToTop()
  }

  if (result.isPending) return <ResultsSkeleton />
  if (result.isError) return <ErrorState message={result.error.message} onRetry={() => result.refetch()} />
  const data = result.data

  return (
    <>
      <ProfileNote profile={data.profile} />
      <LevelSwitch value={data.level} inferred={data.profile?.level} onChange={(lv) => update({ level: lv })} />
      <Results data={data} onPage={(p) => update({ level, page: p })} />
    </>
  )
}

/** Shows exactly what we guessed, so a wrong guess is visible and fixable. */
const ProfileNote = ({ profile }: { profile: SkillProfile | null }) => {
  const me = useMe()
  const queryClient = useQueryClient()
  const refresh = useMutation({
    mutationFn: api.refreshProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['recommended'] }),
  })

  const button = (
    <button
      type="button"
      onClick={() => refresh.mutate()}
      disabled={refresh.isPending}
      className={profile ? btnSecondary : btnPrimary}
    >
      <RefreshIcon className={`size-4 ${refresh.isPending ? 'animate-spin' : ''}`} />
      {refresh.isPending ? 'Reading GitHub…' : profile ? 'Refresh from GitHub' : 'Read my GitHub'}
    </button>
  )
  const avatar = me.data?.avatar_url

  return (
    <section aria-label="What we know about you" className={`${card} animate-enter p-5 sm:p-6`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 gap-4">
          {avatar ? (
            <img src={avatar} alt="" className="size-14 shrink-0 rounded-full border border-rule" />
          ) : (
            <span className={`${iconTile} size-14 rounded-full ${TILE.brand} text-lg font-semibold`}>
              {me.data?.login[0]?.toUpperCase()}
            </span>
          )}
          <div className="min-w-0 max-w-2xl">
            {profile ? (
              <p className="text-[15px] leading-relaxed text-body">
                {profile.languages.length > 0 ? (
                  <>
                    From your {profile.repos_counted} public repos, you write{' '}
                    {profile.languages.map((lang, i) => (
                      <span key={lang.name}>
                        {i > 0 && (i === profile.languages.length - 1 ? ' and ' : ', ')}
                        <strong className="font-semibold text-ink">{lang.name}</strong> ({Math.round(lang.share * 100)}%)
                      </span>
                    ))}
                    .{' '}
                  </>
                ) : (
                  "We couldn't find a main language in your public repos, so language doesn't affect the order. "
                )}
                {profile.merged_prs === 0
                  ? "We found no merged pull requests in other people's projects yet"
                  : `You've had ${profile.merged_prs} pull request${profile.merged_prs === 1 ? '' : 's'} merged in other people's projects`}
                , so we start you at <strong className="font-semibold text-ink">{LEVEL_INFO[profile.level].title.toLowerCase()}</strong>.{' '}
                <span className="text-sm text-muted">Read {timeAgo(profile.updated_at)}.</span>
              </p>
            ) : (
              <p className="text-[15px] leading-relaxed text-body">
                We haven't read your GitHub yet. FirstPR looks at your public repos to see which languages you write, and
                counts pull requests merged in other projects to guess your level. Nothing private is read.
              </p>
            )}
            {profile && (
              <ul className="mt-4 grid grid-cols-3 gap-2 sm:max-w-md">
                <MiniStat icon={<RepoIcon className="size-4" />} tone="sky" value={profile.repos_counted} text="public repos" />
                <MiniStat icon={<MergeIcon className="size-4" />} tone="violet" value={profile.merged_prs} text="merged PRs" />
                <MiniStat icon={<TargetIcon className="size-4" />} tone="green" value={profile.languages.length} text="languages" />
              </ul>
            )}
            {profile && profile.languages.length > 0 && <LanguageBar languages={profile.languages} />}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          {button}
          {refresh.isError && (
            <p role="alert" className="text-sm text-hard">
              {refresh.error.message}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

const MiniStat = ({ icon, tone, value, text }: { icon: React.ReactNode; tone: keyof typeof TILE; value: number; text: string }) => (
  <li className="rounded-lg border border-rule p-2.5">
    <span className={`${iconTile} size-7 ${TILE[tone]}`}>{icon}</span>
    <span className="mt-2 block text-lg font-semibold text-ink tabular-nums">{value}</span>
    <span className="block text-xs text-muted">{text}</span>
  </li>
)

/** Written out in full so Tailwind sees each class. */
const CHECKED: Record<Level, string> = {
  new: 'has-checked:bg-emerald-fill',
  some: 'has-checked:bg-sky-fill',
  experienced: 'has-checked:bg-violet-fill',
}

const LevelSwitch = ({
  value,
  inferred,
  onChange,
}: {
  value: Level
  inferred?: Level
  onChange: (level: Level) => void
}) => (
  <fieldset className="mt-6 flex flex-wrap items-center gap-3">
    <legend className={`${label} float-left mr-1`}>Show issues for</legend>
    <div className="flex flex-wrap gap-1 rounded-xl border border-rule bg-surface p-1">
      {LEVELS.map((lv) => {
        const Icon = LEVEL_ICON[lv]
        return (
          <label
            key={lv}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:text-ink
              ${CHECKED[lv]} has-checked:text-white
              has-focus-visible:outline-2 has-focus-visible:outline-brand-dot`}
          >
            <input
              type="radio"
              name="level"
              value={lv}
              checked={value === lv}
              onChange={() => onChange(lv)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="size-4" />
            {LEVEL_INFO[lv].title}
            {lv === inferred && (
              <>
                <span className="sr-only"> · </span>
                <span className="rounded-full bg-black/10 px-1.5 text-[11px] font-semibold dark:bg-white/15">you</span>
              </>
            )}
          </label>
        )
      })}
    </div>
  </fieldset>
)

/** How the order is decided (app/skills/rank.py): the same weights, drawn as bars. */
const WEIGHTS = [
  ['Your languages', 55, 'bg-brand-dot'],
  ['Fits your level', 25, 'bg-sky-dot'],
  ['Repo health', 12, 'bg-violet-dot'],
  ['Recently active', 8, 'bg-medium-dot'],
] as const

const Results = ({ data, onPage }: { data: RecommendedPage; onPage: (page: number) => void }) =>
  data.items.length === 0 ? (
    <div className="mt-6">
      <Notice title="No open, unclaimed issues right now.">New issues arrive with every daily sync. Check back tomorrow.</Notice>
    </div>
  ) : (
    <>
      <ul className="mt-5 space-y-3">
        {data.items.map((issue, i) => (
          <IssueRow
            key={issue.id}
            issue={issue}
            index={i}
            badge={
              <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand tabular-nums">
                {Math.round(issue.match * 100)}% match
              </span>
            }
            note={
              issue.match_reasons.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-easy">
                  <span className="sr-only">Why it's here: </span>
                  <span className="sr-only">{issue.match_reasons.join(' · ')}</span>
                  {issue.match_reasons.map((reason) => (
                    <span
                      key={reason}
                      aria-hidden="true"
                      className="inline-flex items-center gap-1 rounded-full bg-easy-soft px-2.5 py-0.5"
                    >
                      <CheckIcon className="size-3" />
                      {reason}
                    </span>
                  ))}
                </p>
              )
            }
          />
        ))}
      </ul>
      <Pagination page={data.page} pageSize={data.page_size} total={data.total} onPage={onPage} />
      <section className={`${card} mt-8 p-5 sm:p-6`}>
        <p className="font-semibold text-ink">How the order is decided</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-4">
          {WEIGHTS.map(([name, weight, bar]) => (
            <li key={name} className="rounded-lg border border-rule p-3">
              <p className="flex items-baseline justify-between text-sm">
                <span className="font-medium text-body">{name}</span>
                <span className="font-semibold text-ink tabular-nums">{weight}%</span>
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-well" aria-hidden="true">
                <div className={`h-full origin-left animate-[grow_0.9s_var(--ease-out)_both] rounded-full ${bar}`} style={{ width: `${weight}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Your language counts most, then whether the issue fits your level, then the repo's health and how recently the
          issue was active. Taken issues are left out.{' '}
          <Link to="/explore" className={textLink}>
            Browse by level instead
          </Link>
          .
        </p>
      </section>
    </>
  )

const SignedOut = () => (
  <Notice
    title="Sign in to see issues picked for you"
    action={
      <a href={signInUrl('/for-you')} className={btnPrimary}>
        Sign in with GitHub
      </a>
    }
  >
    FirstPR will rank issues by the languages you write and how much open source you've done. It reads only public
    information.
  </Notice>
)

/** The language shares as one stacked bar in GitHub's own colours, with a legend that repeats the numbers. */
const LanguageBar = ({ languages }: { languages: SkillProfile['languages'] }) => (
  <div className="mt-4">
    <p className={label}>Your languages</p>
    <div className="mt-2 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
      {languages.map((lang) => (
        <div
          key={lang.name}
          className="origin-left animate-[grow_0.9s_var(--ease-out)_both]"
          style={{ width: `${lang.share * 100}%`, backgroundColor: languageColour(lang.name) }}
        />
      ))}
    </div>
    <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-body tabular-nums">
      {languages.map((lang) => (
        <li key={lang.name} className="inline-flex items-center gap-1.5">
          <LanguageDot name={lang.name} />
          {lang.name} {Math.round(lang.share * 100)}%
        </li>
      ))}
    </ul>
  </div>
)
