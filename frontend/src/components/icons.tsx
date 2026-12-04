import type { SVGProps } from 'react'

/** Line icons (24px grid, 1.8px stroke). Decorative: always next to text, so hidden from screen readers. */
const Svg = ({ children, className = '', ...rest }: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`shrink-0 ${/(^|\s)size-/.test(className) ? '' : 'size-4'} ${className}`}
    {...rest}
  >
    {children}
  </svg>
)

type P = SVGProps<SVGSVGElement>

export const SearchIcon = (p: P) => <Svg {...p}><>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </></Svg>
export const StarIcon = (p: P) => <Svg {...p}><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z" /></Svg>
export const ArrowLeftIcon = (p: P) => <Svg {...p}><path d="M19 12H5m6-6-6 6 6 6" /></Svg>
export const ArrowRightIcon = (p: P) => <Svg {...p}><path d="M5 12h14m-6-6 6 6-6 6" /></Svg>
export const ArrowUpRightIcon = (p: P) => <Svg {...p}><path d="M7 17 17 7M8 7h9v9" /></Svg>
export const ExternalIcon = (p: P) => <Svg {...p}><>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </></Svg>
export const CheckIcon = (p: P) => <Svg {...p}><path d="m5 12 5 5L20 7" /></Svg>
export const CheckCircleIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12 3 3 5-6" />
  </></Svg>
export const AlertIcon = (p: P) => <Svg {...p}><>
    <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    <path d="M12 9v4m0 4h.01" />
  </></Svg>
export const ClockIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </></Svg>
export const CommentIcon = (p: P) => <Svg {...p}><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" /></Svg>
export const BookIcon = (p: P) => <Svg {...p}><path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z" /></Svg>
export const CopyIcon = (p: P) => <Svg {...p}><>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </></Svg>
export const ChevronDownIcon = (p: P) => <Svg {...p}><path d="m6 9 6 6 6-6" /></Svg>
export const RefreshIcon = (p: P) => <Svg {...p}><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8m0-4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16m0 4v-4h-4" /></Svg>
export const SunIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </></Svg>
export const MoonIcon = (p: P) => <Svg {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></Svg>
export const XIcon = (p: P) => <Svg {...p}><path d="M18 6 6 18M6 6l12 12" /></Svg>
export const ShieldIcon = (p: P) => <Svg {...p}><>
    <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </></Svg>
export const PulseIcon = (p: P) => <Svg {...p}><path d="M22 12h-4l-3 8-6-16-3 8H2" /></Svg>
export const GaugeIcon = (p: P) => <Svg {...p}><>
    <path d="M4 18a9 9 0 1 1 16 0" />
    <path d="m12 14 4-5" />
    <circle cx="12" cy="14" r="1.2" />
  </></Svg>
export const RepoIcon = (p: P) => <Svg {...p}><>
    <path d="M4 5a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2z" />
    <path d="M4 20a2 2 0 0 0 2 2h12v-4" />
  </></Svg>
export const CodeIcon = (p: P) => <Svg {...p}><path d="m8 7-5 5 5 5M16 7l5 5-5 5" /></Svg>
export const LayersIcon = (p: P) => <Svg {...p}><>
    <path d="m12 3 9 5-9 5-9-5z" />
    <path d="m3 13 9 5 9-5" />
  </></Svg>
export const PullRequestIcon = (p: P) => <Svg {...p}><>
    <circle cx="6" cy="6" r="2.5" />
    <circle cx="6" cy="18" r="2.5" />
    <circle cx="18" cy="18" r="2.5" />
    <path d="M6 8.5v7M18 15.5V9a3 3 0 0 0-3-3h-4m2-2.5L10.5 6 13 8.5" />
  </></Svg>
export const MergeIcon = (p: P) => <Svg {...p}><>
    <circle cx="6" cy="5" r="2.5" />
    <circle cx="6" cy="19" r="2.5" />
    <circle cx="18" cy="12" r="2.5" />
    <path d="M6 7.5v9M6 7.5c0 3 3 4.5 9.5 4.5" />
  </></Svg>
export const BookmarkIcon = (p: P) => <Svg {...p}><path d="M6 3h12v18l-6-4-6 4z" /></Svg>
export const HammerIcon = (p: P) => <Svg {...p}><>
    <path d="m14 7 3-3 4 4-3 3" />
    <path d="M17 11 6 22l-3-3L14 8" />
  </></Svg>
export const BugIcon = (p: P) => <Svg {...p}><>
    <rect x="7" y="8" width="10" height="12" rx="5" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 19l3-2M20 19l-3-2" />
  </></Svg>
export const FileIcon = (p: P) => <Svg {...p}><>
    <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </></Svg>
export const FlaskIcon = (p: P) => <Svg {...p}><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3M7.5 15h9" /></Svg>
export const GlobeIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </></Svg>
export const ZapIcon = (p: P) => <Svg {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></Svg>
export const PlusSquareIcon = (p: P) => <Svg {...p}><>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="M12 8v8M8 12h8" />
  </></Svg>
export const DotsIcon = (p: P) => <Svg {...p}><>
    <circle cx="5" cy="12" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
  </></Svg>
export const SproutIcon = (p: P) => <Svg {...p}><>
    <path d="M12 21v-9" />
    <path d="M12 12C12 7 8 5 4 5c0 5 3 7 8 7zM12 14c0-4 3-6 8-6 0 4-3 6-8 6z" />
  </></Svg>
export const CompassIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="12" r="9" />
    <path d="m15.5 8.5-2 5-5 2 2-5z" />
  </></Svg>
export const MountainIcon = (p: P) => <Svg {...p}><path d="m3 20 6.5-11 4 6.5L16 12l5 8zM9.5 9l2 3" /></Svg>
export const FlameIcon = (p: P) => <Svg {...p}><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 4-2 7 0 4 3 8 7 8z" /></Svg>
export const CalendarIcon = (p: P) => <Svg {...p}><>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </></Svg>
export const TrophyIcon = (p: P) => <Svg {...p}><>
    <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
    <path d="M8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4M12 13v4M8 21h8M9 17h6v4H9z" />
  </></Svg>
export const ChartIcon = (p: P) => <Svg {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Svg>
export const DatabaseIcon = (p: P) => <Svg {...p}><>
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
  </></Svg>
export const EyeOffIcon = (p: P) => <Svg {...p}><>
    <path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3 3.5M6.6 6.6C4.2 8.2 3 12 3 12s4 6 9 6a9 9 0 0 0 4-1" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </></Svg>
export const TargetIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" />
  </></Svg>
export const UserIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </></Svg>
export const TerminalIcon = (p: P) => <Svg {...p}><>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="m7 9 3 3-3 3M13 15h4" />
  </></Svg>
export const LifebuoyIcon = (p: P) => <Svg {...p}><>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4" />
    <path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6" />
  </></Svg>
export const FilterIcon = (p: P) => <Svg {...p}><path d="M3 5h18l-7 9v5l-4 2v-7z" /></Svg>

export const MenuIcon = (p: P) => <Svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>

/** GitHub's mark, filled. Decorative like the others. */
export const GitHubIcon = ({ className = '' }: P) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" className={`shrink-0 ${className || 'size-4'}`}>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>
)
