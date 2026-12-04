import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'

import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  CommentIcon,
  CopyIcon,
  FlaskIcon,
  HammerIcon,
  LifebuoyIcon,
  PullRequestIcon,
  RepoIcon,
  TargetIcon,
  TerminalIcon,
} from '../components/icons'
import { PageHero, PageLayout } from '../components/SiteHeader'
import { btnPrimary, card, iconTile, pageTitle, sectionTitle, TILE, textLink, type Tone } from '../components/ui'

const STEPS = [
  { n: 1, title: "Pick an issue that's still free", stage: 'Preparation', icon: TargetIcon, tone: 'green' },
  { n: 2, title: 'Ask before you start', stage: 'Communication', icon: CommentIcon, tone: 'sky' },
  { n: 3, title: 'Fork and clone the project', stage: 'Setup', icon: RepoIcon, tone: 'violet' },
  { n: 4, title: 'Make the change on a new branch', stage: 'Implementation', icon: HammerIcon, tone: 'amber' },
  { n: 5, title: 'Commit and push', stage: 'Packaging', icon: TerminalIcon, tone: 'rose' },
  { n: 6, title: 'Open the pull request', stage: 'Submission', icon: PullRequestIcon, tone: 'brand' },
] as const satisfies readonly { n: number; title: string; stage: string; icon: unknown; tone: Tone }[]

/** "Your first PR in 6 steps": for someone who has never contributed to open source. */
export const GuidePage = () => (
  <PageLayout
    hero={
      <PageHero>
        <h1 className={pageTitle}>Your first pull request, in 6 steps</h1>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
          <li className="inline-flex items-center gap-1.5">
            <ClockIcon className="size-4" /> About 5 minutes to read
          </li>
          <li className="inline-flex items-center gap-1.5">
            <CheckIcon className="size-4 text-easy" /> No Git experience assumed
          </li>
        </ul>
        {/* The six steps as links you can jump between. */}
        <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {STEPS.map((step) => (
            <li key={step.n}>
              <a
                href={`#step-${step.n}`}
                className="flex h-full items-center gap-2.5 rounded-lg border border-rule p-2.5 transition-colors hover:border-rule-strong hover:bg-well/60"
              >
                <span className={`${iconTile} size-8 ${TILE[step.tone]}`}>
                  <step.icon className="size-4" />
                </span>
                <span className="min-w-0 text-xs leading-snug">
                  <span className="block text-muted">Step {step.n}</span>
                  <span className="block font-medium text-ink">{step.stage}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </PageHero>
    }
  >
    <div className="grid items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
      <nav aria-label="Steps" className="hidden lg:sticky lg:top-24 lg:block">
        <p className="px-2 text-xs font-medium text-muted">On this page</p>
        <ol className="mt-3 space-y-0.5 text-sm">
          {STEPS.map((step) => (
            <li key={step.n}>
              <a
                href={`#step-${step.n}`}
                className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-body transition-colors hover:bg-well hover:text-ink"
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-well text-[11px] font-semibold text-muted">
                  {step.n}
                </span>
                {step.title}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#stuck"
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-body transition-colors hover:bg-well hover:text-ink"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-medium-soft text-[11px] font-semibold text-medium">
                ?
              </span>
              If you get stuck
            </a>
          </li>
        </ol>
      </nav>

      <article className="min-w-0">
        <div className={`${card} p-5 sm:p-6`}>
          <div className="text-[15px] leading-[1.7]">
            <p className="text-body">
              A pull request (PR) is how you propose a change to someone else's project: you copy their code, change it,
              and ask them to take your change. Nobody expects you to know their codebase. They expect you to
              communicate.
            </p>
            <p className="mt-2 text-muted">
              You'll need a free GitHub account and Git installed. If <Code>git --version</Code> prints a version
              number in your terminal, you're ready.
            </p>
          </div>
        </div>

        <ol className="mt-4 space-y-4">
          <Step n={1} title="Pick an issue that's still free">
            <p>
              Browse <Link to="/explore/new" className={textLink}>issues for newcomers</Link>.
              FirstPR hides issues that are closed, assigned, or claimed in the comments, but things move fast:
              open the issue on GitHub and read every comment before you decide.
            </p>
            <p>
              Choose something you understand at least half of. "Fix a typo in the docs" is a perfectly good first
              PR. The goal of the first one is learning the process, not impressing anyone.
            </p>
          </Step>

          <Step n={2} title="Ask before you start">
            <p>Comment on the issue so nobody duplicates your work, and wait for a maintainer to say yes:</p>
            <Quote>
              Hi! I'd like to work on this. My plan is to change X in <Code>path/to/file</Code>. Does that sound
              right?
            </Quote>
            <p>
              Saying what you plan to do gets you better answers than "can I take this?". If nobody replies in a few
              days, it's fine to start anyway and mention that in your PR.
            </p>
          </Step>

          <Step n={3} title="Fork and clone the project">
            <p>
              Click <strong>Fork</strong> on the repo's GitHub page: that makes your own copy you're allowed to
              change. Then download it:
            </p>
            <Terminal>
              {`git clone https://github.com/YOUR-NAME/PROJECT.git
cd PROJECT
git remote add upstream https://github.com/OWNER/PROJECT.git`}
            </Terminal>
            <p>
              Look for a <Code>CONTRIBUTING.md</Code> file and follow its setup steps. It tells you how to install,
              run the tests, and what the maintainers care about.
            </p>
          </Step>

          <Step n={4} title="Make the change on a new branch">
            <Terminal>{`git switch -c fix-typo-in-readme`}</Terminal>
            <p>
              Keep the change small and focused on the issue. Don't reformat files you didn't need to touch. Run the
              project's tests before moving on, so you find problems before the reviewer does.
            </p>
          </Step>

          <Step n={5} title="Commit and push">
            <Terminal>
              {`git add README.md
git commit -m "Fix typo in installation section"
git push -u origin fix-typo-in-readme`}
            </Terminal>
            <p>Write commit messages that say what changed, so someone skimming the history understands it.</p>
          </Step>

          <Step n={6} title="Open the pull request">
            <p>
              GitHub shows a <strong>Compare &amp; pull request</strong> button after you push. In the description,
              write what you changed and why, and add <Code>Fixes #123</Code> (the issue number) so the issue closes
              automatically when your PR is merged.
            </p>
            <p>
              Then wait. Reviews can take days. When a maintainer asks for changes, that's normal, not a rejection:
              push more commits to the same branch and the PR updates itself.
            </p>
          </Step>
        </ol>

        <section id="stuck" aria-labelledby="stuck-title" className={`${card} mt-4 scroll-mt-24 p-5 sm:p-7`}>
          <h2 id="stuck-title" className={`${sectionTitle} flex items-center gap-2.5`}>
            <LifebuoyIcon className="size-5 text-medium" />
            If you get stuck (everyone does)
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Maintainers want you to succeed. Here's how to handle the three most common roadblocks.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {STUCK.map(([title, text, Icon, tone]) => (
              <li key={title} className="rounded-lg border border-rule p-4">
                <span className={`${iconTile} size-8 ${TILE[tone]}`}>
                  <Icon className="size-4" />
                </span>
                <p className="mt-3 text-sm font-semibold text-ink">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${card} mt-4 flex flex-col gap-4 border-brand-line bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7`}>
          <div>
            <p className="text-lg font-semibold text-ink">Put it into practice</p>
            <p className="mt-1 text-sm text-muted">Issues for newcomers are open, unclaimed and labelled by their maintainers.</p>
          </div>
          <Link to="/explore/new" className={btnPrimary}>
            Find your first issue
            <ArrowRightIcon />
          </Link>
        </section>
      </article>
    </div>
  </PageLayout>
)

const STUCK = [
  ['Ask on the issue', 'Say what you tried and what happened. Specific questions get answers.', CommentIcon, 'sky'],
  ["Tests failing that you didn't touch?", 'Mention it in the PR. It may already be broken on the main branch.', FlaskIcon, 'rose'],
  ['No reply for a week?', 'A polite "friendly ping" comment is fine.', ClockIcon, 'violet'],
] as const

const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => {
  const step = STEPS[n - 1]
  return (
    <li id={`step-${n}`} className={`${card} scroll-mt-24 p-5 sm:p-7`}>
      <div className="flex items-center gap-3">
        <span className={`${iconTile} size-10 ${TILE[step.tone]}`}>
          <step.icon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted">
            Step {n} of 6 · {step.stage}
          </p>
          <h2 className="text-lg font-semibold text-ink sm:text-xl">
            <span className="sr-only">Step {n}: </span>
            {title}
          </h2>
        </div>
      </div>
      <div className="mt-4 space-y-4 text-[15px] leading-[1.7] text-body">{children}</div>
    </li>
  )
}

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded-md bg-well px-1.5 py-0.5 font-mono text-[0.85em] text-ink">{children}</code>
)

/** A shell snippet with a working copy button. */
const Terminal = ({ children }: { children: string }) => {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard?.writeText(children).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  return (
    <div className="overflow-hidden rounded-lg border border-rule bg-code">
      <div className="flex items-center justify-between border-b border-rule px-3 py-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <TerminalIcon className="size-3.5" />
          Terminal
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted transition-colors hover:bg-well hover:text-ink"
        >
          {copied ? <CheckIcon className="size-3.5 text-easy" /> : <CopyIcon className="size-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-ink">
        <code>
          {children.split('\n').map((line, i) => (
            <span key={i} className="block">
              <span aria-hidden="true" className="mr-2 text-muted select-none">$</span>
              {line}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}

const Quote = ({ children }: { children: ReactNode }) => (
  <blockquote className="border-l-4 border-sky-dot bg-sky-soft px-4 py-3 text-body">{children}</blockquote>
)
