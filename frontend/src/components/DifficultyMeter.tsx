import type { Difficulty } from '../api/client'

const FILLED: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 }
const LOOK: Record<Difficulty, { pill: string; bar: string }> = {
  easy: { pill: 'bg-easy-soft text-easy', bar: 'bg-easy-dot' },
  medium: { pill: 'bg-medium-soft text-medium', bar: 'bg-medium-dot' },
  hard: { pill: 'bg-hard-soft text-hard', bar: 'bg-hard-dot' },
}

/** A tinted pill with three rising bars, 1–3 filled, and the word, so size never depends on colour alone. */
export const DifficultyMeter = ({ label, reasons, large = false }: { label: Difficulty | null; reasons: string[]; large?: boolean }) => {
  if (!label) return <span className="text-xs text-muted">Size not estimated</span>

  const look = LOOK[label]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${look.pill} ${large ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs'}`}
      title={reasons.length ? `Estimated from: ${reasons.join('; ')}` : undefined}
    >
      <span aria-hidden="true" className="flex items-end gap-[2px]">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[3px] rounded-full ${i <= FILLED[label] ? look.bar : 'bg-current opacity-25'}`}
            style={{ height: (large ? 4 : 3) + i * 3 }}
          />
        ))}
      </span>
      {label[0].toUpperCase() + label.slice(1)}
    </span>
  )
}
