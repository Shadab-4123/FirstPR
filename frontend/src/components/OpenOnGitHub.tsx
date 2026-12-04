import { useRef } from 'react'
import { useLocation } from 'react-router'

import { signInUrl } from '../api/client'
import { useMe } from '../lib/saved'
import { CheckIcon, ExternalIcon, GitHubIcon, XIcon } from './icons'
import { Logo } from './Logo'
import { btnPrimary, btnSecondary } from './ui'

const PERKS = [
  'Save issues and mark your progress, from "Saved" to "Merged"',
  'See your GitHub contribution graph grow',
  'Get issues picked for the languages you already use',
]

/** The issue page's main button. Signed-out visitors first get one chance to sign in, so
 *  the issue they pick up can be tracked; "Later" goes straight on to GitHub. */
export const OpenOnGitHub = ({ url }: { url: string }) => {
  const me = useMe()
  const dialog = useRef<HTMLDialogElement>(null)
  const location = useLocation()
  const className = `${btnPrimary} h-11 w-full`
  const label = (
    <>
      <GitHubIcon className="size-4" />
      Open on GitHub
    </>
  )

  if (me.isPending || me.data) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className={className}>
        {label}
      </a>
    )
  }

  const close = () => dialog.current?.close()
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="sign-in-title"
        // A click on the backdrop lands on the dialog itself: treat it like "close".
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-rule bg-surface p-0 text-body shadow-pop backdrop:bg-black/50"
      >
        <div className="relative p-6">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-well hover:text-ink"
          >
            <XIcon className="size-4" />
          </button>
          <Logo className="size-10" />
          <h2 id="sign-in-title" className="mt-4 text-xl font-semibold text-ink">
            Track your open source journey
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Sign in with GitHub before you start, and FirstPR keeps a record of this issue and the ones after it.
          </p>
          <ul className="mt-5 space-y-2 text-sm text-body">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5">
                <CheckIcon className="mt-0.5 size-4 shrink-0 text-easy" />
                {perk}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-2">
            <a href={signInUrl(location.pathname)} className={`${btnPrimary} h-11`}>
              <GitHubIcon className="size-4" />
              Sign in with GitHub
            </a>
            <a href={url} target="_blank" rel="noreferrer" onClick={close} className={`${btnSecondary} h-11`}>
              Later, just open on GitHub
              <ExternalIcon className="size-3.5 text-muted" />
            </a>
          </div>
          <p className="mt-4 text-center text-xs text-muted">
            FirstPR only reads your public profile. It never posts or writes code for you.
          </p>
        </div>
      </dialog>
    </>
  )
}
