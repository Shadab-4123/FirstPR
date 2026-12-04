import { languageColour } from './languageColour'

export const LanguageDot = ({ name, className = 'size-2.5' }: { name: string | null | undefined; className?: string }) => (
  <span
    aria-hidden="true"
    className={`inline-block shrink-0 rounded-full ring-1 ring-black/10 ${className}`}
    style={{ backgroundColor: languageColour(name) }}
  />
)
