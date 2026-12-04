import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'

import { api } from '../api/client'
import { timeAgo } from '../lib/format'
import { useMe, useSaved } from '../lib/saved'
import { AccountMenu } from './AccountMenu'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'
import { pageWidth } from './ui'

const NAV = [
  { to: '/', label: 'Search', end: true },
  { to: '/explore', label: 'Explore', end: false },
  { to: '/guide', label: 'Guide', end: false },
]

const SIGNED_IN_NAV = [
  { to: '/for-you', label: 'For you', end: false },
  { to: '/my-issues', label: 'My issues', end: false },
  { to: '/activity', label: 'Activity', end: false },
]

const STATS_NAV = { to: '/stats', label: 'Stats', end: false }

const REPO_URL = 'https://github.com/Shadab-4123/FirstPR'

/** Header, the page itself, and the footer. */
export const PageLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col">
    <SiteHeader />
    <main className={`${pageWidth} flex-1 animate-fade pt-10 pb-24 sm:pt-14`}>{children}</main>
    <SiteFooter />
  </div>
)

export const SiteHeader = () => {
  const me = useMe()
  const saved = useSaved()
  const links = [...NAV, ...(me.data ? SIGNED_IN_NAV : []), STATS_NAV]
  const savedCount = saved.data?.length ?? 0

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper/80 backdrop-blur-xl backdrop-saturate-150">
      <div className={`${pageWidth} flex h-14 items-center gap-6`}>
        <Link to="/" className="flex shrink-0 items-center gap-2 rounded-md">
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight text-ink">FirstPR</span>
        </Link>

        {/* Wide screens: inline. Phones: a scrollable row under the logo (see below). */}
        <nav aria-label="Main" className="hidden min-w-0 md:block">
          <NavList links={links} savedCount={savedCount} />
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <AccountMenu />
        </div>
      </div>
      <nav aria-label="Main" className="-mt-1 overflow-x-auto px-3 pb-2 md:hidden">
        <NavList links={links} savedCount={savedCount} />
      </nav>
    </header>
  )
}

const NavList = ({ links, savedCount }: { links: { to: string; label: string; end: boolean }[]; savedCount: number }) => (
  <ul className="flex gap-0.5 text-sm whitespace-nowrap">
    {links.map(({ to, label, end }) => (
      <li key={to}>
        <NavLink
          to={to}
          end={end}
          className={({ isActive }) =>
            `inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 transition-colors ${
              isActive ? 'bg-well font-medium text-ink' : 'text-muted hover:text-ink'
            }`
          }
        >
          {label}
          {to === '/my-issues' && savedCount > 0 && (
            <span className="min-w-4 rounded-full bg-ink px-1 text-center text-[10px] leading-4 font-semibold text-paper tabular-nums">
              <span className="sr-only">(</span>
              {savedCount}
              <span className="sr-only"> saved)</span>
            </span>
          )}
        </NavLink>
      </li>
    ))}
  </ul>
)

/** "8,378 open issues in 5,770 repos · synced 3 days ago": the index's size and age. */
export const Freshness = ({ className = '' }: { className?: string }) => {
  const stats = useQuery({ queryKey: ['stats'], queryFn: api.stats, staleTime: 60_000 })
  if (!stats.data) return <p className={`h-5 ${className}`} aria-hidden="true" />
  const { issues_available, repos_indexed, last_sync } = stats.data
  return (
    <p className={`flex animate-fade items-center gap-2 text-sm text-muted ${className}`}>
      <span aria-hidden="true" className="size-2 rounded-full bg-open-dot" />
      <span>
        <span className="text-ink tabular-nums">{issues_available.toLocaleString()}</span> open issues in{' '}
        <span className="tabular-nums">{repos_indexed.toLocaleString()}</span> repos
        {last_sync && <> · synced {timeAgo(last_sync.finished_at ?? last_sync.started_at)}</>}
      </span>
    </p>
  )
}

const FOOTER_LINKS = [
  { label: 'Guide', to: '/guide' },
  { label: 'Stats', to: '/stats' },
  { label: 'Source code', href: REPO_URL },
  { label: 'How sizes are tested', href: `${REPO_URL}/blob/main/ml/EVAL.md` },
]

const SiteFooter = () => (
  <footer className="border-t border-rule">
    <div className={`${pageWidth} flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between`}>
      <div className="flex items-center gap-2.5">
        <Logo className="size-5" />
        <p className="text-sm text-muted">Open-source issues you can actually take.</p>
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {FOOTER_LINKS.map((link) => (
          <li key={link.label}>
            {link.to ? (
              <Link to={link.to} className="text-muted transition-colors hover:text-ink">
                {link.label}
              </Link>
            ) : (
              <a href={link.href} target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-ink">
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  </footer>
)
