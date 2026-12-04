import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'

import { api, signInUrl } from '../api/client'
import { useMe } from '../lib/saved'
import { GitHubIcon } from './icons'
import { btnPrimary } from './ui'

/** "Sign in with GitHub", or the signed-in user's avatar, which shows or hides a short list
 *  of their pages and Sign out (a disclosure: Tab moves through it, Escape closes it). */
export const AccountMenu = () => {
  const queryClient = useQueryClient()
  const location = useLocation()
  const me = useMe()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const logout = useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      queryClient.setQueryData(['me'], null)
      queryClient.removeQueries({ queryKey: ['saved'] }) // never show the last user's list
    },
  })

  // Close on a click elsewhere, or on Escape (focus goes back to the avatar).
  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (me.isPending) return <span className="inline-block h-8 w-8 sm:w-36" aria-hidden="true" />
  if (!me.data) {
    // Come back to the page you were on after GitHub.
    const here = location.pathname + location.search
    return (
      <a href={signInUrl(here)} className={`${btnPrimary} h-9 px-3`}>
        <GitHubIcon className="hidden size-4 sm:block" />
        <span>
          Sign in<span className="hidden sm:inline"> with GitHub</span>
        </span>
      </a>
    )
  }

  const { login, avatar_url, name } = me.data
  return (
    <div
      ref={root}
      className="relative"
      // Tabbing out of the list closes it.
      onBlur={(e) => !root.current?.contains(e.relatedTarget as Node) && setOpen(false)}
    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Account: ${login}`}
        className="flex h-9 items-center gap-2 rounded-full p-0.5 text-sm text-ink transition-colors hover:bg-well sm:pr-3"
      >
        {avatar_url ? (
          <img src={avatar_url} alt="" className="size-8 rounded-full border border-rule" />
        ) : (
          <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand uppercase">
            {login[0]}
          </span>
        )}
        <span className="hidden font-medium sm:inline">{login}</span>
      </button>
      {open && (
        <div
          id={panelId}
          className="absolute right-0 z-40 mt-2 w-56 origin-top-right animate-enter rounded-xl border border-rule bg-surface p-1.5 shadow-pop"
        >
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">{name ?? login}</p>
            <p className="truncate text-xs text-muted">@{login}</p>
          </div>
          <div aria-hidden="true" className="my-1 h-px bg-rule" />
          {[
            ['/for-you', 'For you'],
            ['/my-issues', 'My issues'],
            ['/activity', 'Activity'],
          ].map(([to, text]) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm text-body transition-colors hover:bg-well hover:text-ink"
            >
              {text}
            </Link>
          ))}
          <div aria-hidden="true" className="my-1 h-px bg-rule" />
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              trigger.current?.focus()
              logout.mutate()
            }}
            disabled={logout.isPending}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm text-body transition-colors hover:bg-hard-soft hover:text-hard disabled:opacity-50"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
