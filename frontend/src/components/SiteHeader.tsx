import { useQuery } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router'

import { api } from '../api/client'
import { timeAgo } from '../lib/format'
import { useMe, useSaved } from '../lib/saved'
import { AccountMenu } from './AccountMenu'
import { MenuIcon, XIcon } from './icons'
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

type NavItem = { to: string; label: string; end: boolean }

/** Header, an optional page header band, the page itself, and the footer. */
export const PageLayout = ({ children, hero }: { children: ReactNode; hero?: ReactNode }) => (
  <div className="flex min-h-screen flex-col">
    <SiteHeader />
    <main className="flex-1">
      {hero}
      <div className={`${pageWidth} animate-fade pt-6 pb-20 sm:pt-8`}>{children}</div>
    </main>
    <SiteFooter />
  </div>
)

/** The white band under the header that holds a page's title (and, on Search, the search). */
export const PageHero = ({ children }: { children: ReactNode }) => (
  <section className="border-b border-rule bg-surface">
    <div className={`${pageWidth} py-8 sm:py-12`}>{children}</div>
  </section>
)

export const SiteHeader = () => {
  const me = useMe()
  const saved = useSaved()
  const links: NavItem[] = [...NAV, ...(me.data ? SIGNED_IN_NAV : []), STATS_NAV]
  const savedCount = saved.data?.length ?? 0
  // The menu remembers which page it was opened on, so moving to another page closes it.
  const { pathname } = useLocation()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const menuOpen = openOn === pathname
  const setMenuOpen = (open: boolean | ((was: boolean) => boolean)) =>
    setOpenOn((typeof open === 'function' ? open(menuOpen) : open) ? pathname : null)

  // Escape closes it too.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-surface/90 backdrop-blur-md">
      <div className={`${pageWidth} flex h-14 items-center gap-2 sm:h-16 sm:gap-6`}>
        <Link to="/" className="flex shrink-0 items-center gap-2 rounded-lg">
          <Logo className="size-8" />
          <span className="text-[17px] font-semibold tracking-tight text-ink">FirstPR</span>
        </Link>

        <nav aria-label="Main" className="hidden min-w-0 md:block">
          <ul className="flex gap-1 text-sm">
            {links.map((link) => (
              <li key={link.to}>
                <NavItemLink link={link} savedCount={savedCount} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <AccountMenu />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="phone-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="flex size-9 items-center justify-center rounded-lg border border-rule text-ink transition-colors hover:bg-well md:hidden"
          >
            {menuOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="phone-menu" aria-label="Main" className="animate-fade border-t border-rule bg-surface md:hidden">
          <ul className={`${pageWidth} grid gap-1 py-3`}>
            {links.map((link) => (
              <li key={link.to}>
                <NavItemLink link={link} savedCount={savedCount} large />
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}

const NavItemLink = ({ link, savedCount, large = false }: { link: NavItem; savedCount: number; large?: boolean }) => (
  <NavLink
    to={link.to}
    end={link.end}
    className={({ isActive }) =>
      `flex items-center gap-2 rounded-lg font-medium transition-colors ${
        large ? 'h-11 px-3 text-[15px]' : 'h-9 px-3'
      } ${isActive ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-well hover:text-ink'}`
    }
  >
    {link.label}
    {link.to === '/my-issues' && savedCount > 0 && (
      <span className="min-w-5 rounded-full bg-brand-fill px-1.5 text-center text-[11px] leading-5 font-semibold text-white tabular-nums">
        <span className="sr-only">(</span>
        {savedCount}
        <span className="sr-only"> saved)</span>
      </span>
    )}
  </NavLink>
)

/** "8,974 open issues in 6,222 repos · synced 3 hours ago": the index's size and age. */
export const Freshness = ({ className = '' }: { className?: string }) => {
  const stats = useQuery({ queryKey: ['stats'], queryFn: api.stats, staleTime: 60_000 })
  if (!stats.data) return <p className={`h-5 ${className}`} aria-hidden="true" />
  const { issues_available, repos_indexed, last_sync } = stats.data
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted ${className}`}>
      <span aria-hidden="true" className="size-2 rounded-full bg-easy-dot" />
      <span>
        <strong className="font-semibold text-ink tabular-nums">{issues_available.toLocaleString()}</strong> open issues in{' '}
        <strong className="font-semibold text-ink tabular-nums">{repos_indexed.toLocaleString()}</strong> repos
      </span>
      {last_sync && <span>· synced {timeAgo(last_sync.finished_at ?? last_sync.started_at)}</span>}
    </p>
  )
}

const FOOTER_COLUMNS: { title: string; links: { label: string; to?: string; href?: string }[] }[] = [
  {
    title: 'Find issues',
    links: [
      { label: 'Search', to: '/' },
      { label: 'Explore by level', to: '/explore' },
      { label: 'New to open source', to: '/explore/new' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { label: 'Your first PR in 6 steps', to: '/guide' },
      { label: 'How sizes are tested', href: `${REPO_URL}/blob/main/ml/EVAL.md` },
      { label: 'FirstPR in numbers', to: '/stats' },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'Source code', href: REPO_URL },
      { label: 'Report a problem', href: `${REPO_URL}/issues` },
    ],
  },
]

const SiteFooter = () => (
  <footer className="border-t border-rule bg-surface">
    <div className={`${pageWidth} grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)]`}>
      <div className="max-w-xs sm:col-span-2 lg:col-span-1">
        <Link to="/" className="inline-flex items-center gap-2">
          <Logo className="size-7" />
          <span className="font-semibold text-ink">FirstPR</span>
        </Link>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Open-source issues you can actually fix: open, unclaimed, in active repos, with an honest size estimate.
        </p>
      </div>
      {FOOTER_COLUMNS.map((column) => (
        <div key={column.title}>
          <p className="text-sm font-semibold text-ink">{column.title}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {column.links.map((link) => (
              <li key={link.label}>
                {link.to ? (
                  <Link to={link.to} className="text-muted transition-colors hover:text-brand">
                    {link.label}
                  </Link>
                ) : (
                  <a href={link.href} target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-brand">
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <p className={`${pageWidth} border-t border-rule py-5 text-xs text-muted`}>
      Built by Shadab Raza. Issues are refreshed from GitHub every day at 02:30 UTC.
    </p>
  </footer>
)
