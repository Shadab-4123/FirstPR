import type { Difficulty } from '../api/client'

const FILLED: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 }
const LOOK: Record<Difficulty, { text: string; bar: string }> = {
  easy: { text: 'text-easy', bar: 'bg-easy-dot' },
  medium: { text: 'text-medium', bar: 'bg-medium-dot' },
  hard: { text: 'text-hard', bar: 'bg-hard-dot' },
}

/** Three rising bars, 1–3 filled, and the word, so the size never depends on colour alone. */
export const DifficultyMeter = ({ label, reasons }: { label: Difficulty | null; reasons: string[] }) => {
  if (!label) return <span className="text-[13px] text-muted">Size not estimated</span>

  const look = LOOK[label]
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${look.text}`}
      title={reasons.length ? `Estimated from: ${reasons.join('; ')}` : undefined}
    >
      <span aria-hidden="true" className="flex items-end gap-[2px]">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-[3px] rounded-full ${i <= FILLED[label] ? look.bar : 'bg-rule-strong'}`}
            style={{ height: 4 + i * 3 }}
          />
        ))}
      </span>
      {label[0].toUpperCase() + label.slice(1)}
    </span>
  )
}
