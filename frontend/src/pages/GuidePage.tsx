import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'

import { ArrowRightIcon, CheckIcon, CopyIcon } from '../components/icons'
import { PageLayout } from '../components/SiteHeader'
import { btnPrimary, pageLead, pageTitle, sectionTitle, textLink } from '../components/ui'

const STEPS = [
  { n: 1, title: "Pick an issue that's still free", stage: 'Preparation' },
  { n: 2, title: 'Ask before you start', stage: 'Communication' },
  { n: 3, title: 'Fork and clone the project', stage: 'Setup' },
  { n: 4, title: 'Make the change on a new branch', stage: 'Implementation' },
  { n: 5, title: 'Commit and push', stage: 'Packaging' },
  { n: 6, title: 'Open the pull request', stage: 'Submission' },
] as const

/** "Your first PR in 6 steps": for someone who has never contributed to open source. */
export const GuidePage = () => (
  <PageLayout>
    <header className="max-w-2xl">
      <h1 className={pageTitle}>Your first pull request, in 6 steps</h1>
      <p className={pageLead}>About 5 minutes to read. No Git experience assumed.</p>
    </header>

    <div className="mt-12 grid items-start gap-12 lg:grid-cols-[13rem_1fr]">
      <nav aria-label="Steps" className="hidden lg:sticky lg:top-24 lg:block">
        <p className="text-xs font-medium text-muted">On this page</p>
        <ol className="mt-3 space-y-0.5 border-l border-rule text-sm">
          {STEPS.map((step) => (
            <li key={step.n}>
              <a
                href={`#step-${step.n}`}
                className="-ml-px block border-l border-transparent py-1.5 pl-4 text-muted transition-colors hover:border-ink hover:text-ink"
              >
                {step.title}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#stuck"
              className="-ml-px block border-l border-transparent py-1.5 pl-4 text-muted transition-colors hover:border-ink hover:text-ink"
            >
              If you get stuck
            </a>
          </li>
        </ol>
      </nav>

      <article className="min-w-0 max-w-[68ch]">
        <p className="text-[15px] leading-[1.7] text-body">
          A pull request (PR) is how you propose a change to someone else's project: you copy their code, change it,
          and ask them to take your change. Nobody expects you to know their codebase. They expect you to communicate.
        </p>
        <p className="mt-3 text-[15px] leading-[1.7] text-muted">
          You'll need a free GitHub account and Git installed. If <Code>git --version</Code> prints a version number in
          your terminal, you're ready.
        </p>

        <ol className="mt-12 space-y-14">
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

        <section id="stuck" aria-labelledby="stuck-title" className="mt-16 scroll-mt-24 border-t border-rule pt-10">
          <h2 id="stuck-title" className={sectionTitle}>
            If you get stuck (everyone does)
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Maintainers want you to succeed. Here's how to handle the three most common roadblocks.
          </p>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {STUCK.map(([title, text]) => (
              <li key={title}>
                <p className="text-sm font-medium text-ink">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 flex flex-col gap-5 rounded-2xl border border-rule p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-lg font-semibold tracking-tight text-ink">Put it into practice</p>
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
  ['Ask on the issue', 'Say what you tried and what happened. Specific questions get answers.'],
  ["Tests failing that you didn't touch?", 'Mention it in the PR. It may already be broken on the main branch.'],
  ['No reply for a week?', 'A polite "friendly ping" comment is fine.'],
] as const

const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <li id={`step-${n}`} className="scroll-mt-24">
    <p className="font-mono text-xs text-muted">
      {String(n).padStart(2, '0')} · {STEPS[n - 1].stage}
    </p>
    <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink">
      <span className="sr-only">Step {n}: </span>
      {title}
    </h2>
    <div className="mt-4 space-y-4 text-[15px] leading-[1.7] text-body">{children}</div>
  </li>
)

const Code = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-well px-1.5 py-0.5 font-mono text-[0.85em] text-ink">{children}</code>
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
    <div className="group relative overflow-hidden rounded-xl border border-rule bg-code">
      <button
        type="button"
        onClick={copy}
        className="absolute top-2.5 right-2.5 inline-flex h-7 items-center gap-1 rounded-md border border-rule bg-surface px-2 text-xs text-muted transition-colors hover:text-ink"
      >
        {copied ? <CheckIcon className="size-3.5 text-open" /> : <CopyIcon className="size-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="overflow-x-auto p-4 pr-24 font-mono text-[13px] leading-relaxed text-ink">
        <code>{children}</code>
      </pre>
    </div>
  )
}

const Quote = ({ children }: { children: ReactNode }) => (
  <blockquote className="border-l-2 border-ink pl-4 text-muted italic">{children}</blockquote>
)
