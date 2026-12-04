/** The mark: a pull request's branch-and-merge shape, drawn small and plain. */
export const Logo = ({ className = 'size-6' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <rect width="24" height="24" rx="6" className="fill-ink" />
    <g fill="none" strokeWidth="1.8" strokeLinecap="round" className="stroke-paper">
      <circle cx="8" cy="7" r="1.6" />
      <circle cx="8" cy="17" r="1.6" />
      <circle cx="16" cy="17" r="1.6" />
      <path d="M8 8.6v6.8M16 15.4V11a2.5 2.5 0 0 0-2.5-2.5H11" />
    </g>
  </svg>
)
