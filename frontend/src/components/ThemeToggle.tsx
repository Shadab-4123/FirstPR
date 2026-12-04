import { useSyncExternalStore } from 'react'

import { chooseTheme, currentTheme } from '../lib/theme'
import { MoonIcon, SunIcon } from './icons'

/** Re-render when the theme changes, whoever changed it (this button, or the device's setting). */
const watchTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

/** One button: switches between the light and dark themes. The icons turn and cross-fade. */
export const ThemeToggle = () => {
  const theme = useSyncExternalStore(watchTheme, currentTheme)
  const next = theme === 'dark' ? 'light' : 'dark'
  const icon = 'absolute size-[17px] transition-[opacity,transform] duration-300 ease-out'
  return (
    <button
      type="button"
      onClick={() => chooseTheme(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="relative flex size-9 items-center justify-center rounded-lg border border-rule text-muted transition-colors hover:bg-well hover:text-ink"
    >
      <SunIcon className={`${icon} ${theme === 'dark' ? 'rotate-0 opacity-100' : '-rotate-90 scale-50 opacity-0'}`} />
      <MoonIcon className={`${icon} ${theme === 'dark' ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 opacity-100'}`} />
    </button>
  )
}
