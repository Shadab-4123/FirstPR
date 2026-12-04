import { PullRequestIcon } from './icons'

/** Shadab's original mark, unchanged: a white pull-request icon on the indigo tile
 *  (the same as public/favicon.svg). The site's brand colour is taken from it. */
export const Logo = ({ className = 'size-8' }: { className?: string }) => (
  <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-lg bg-logo text-white ${className}`}>
    <PullRequestIcon className="size-[56%]" />
  </span>
)
