import type { SavedStatus } from '../api/client'
import { STATUSES } from '../lib/saved'
import { CheckIcon } from './icons'

/** The four steps as a vertical progress line: one click moves an issue along. Steps already
 *  passed are ticked, the current one is filled, the rest are open circles. */
export const StatusPicker = ({
  value,
  onChange,
  disabled,
  name,
}: {
  value: SavedStatus
  onChange: (status: SavedStatus) => void
  disabled?: boolean
  name: string
}) => {
  const current = STATUSES.findIndex((s) => s.value === value)
  return (
    <fieldset disabled={disabled} className="disabled:opacity-60">
      <legend className="sr-only">Your progress</legend>
      <ol>
        {STATUSES.map((status, i) => {
          const checked = i === current
          const done = i < current
          const hintId = `${name}-${status.value}-hint`
          return (
            <li
              key={status.value}
              className="relative flex gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-well/70
                has-focus-visible:outline-2 has-focus-visible:outline-brand-dot"
            >
              {/* The line joining this step to the next. */}
              {i < STATUSES.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-7 bottom-[-6px] left-[17px] w-px transition-colors duration-300 ${done ? 'bg-easy-dot' : 'bg-rule-strong'}`}
                />
              )}
              <span
                aria-hidden="true"
                className={`relative mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                  checked
                    ? 'border-emerald-fill bg-emerald-fill ring-4 ring-easy-dot/20'
                    : done
                    ? 'border-emerald-fill bg-emerald-fill text-white'
                    : 'border-control bg-surface'
                }`}
              >
                {done && <CheckIcon className="size-3" />}
                {checked && <span className="size-1.5 rounded-full bg-white" />}
              </span>
              <span className="min-w-0 flex-1">
                <label
                  className={`block cursor-pointer text-sm after:absolute after:inset-0 ${
                    checked ? 'font-semibold text-easy' : 'text-body'
                  }`}
                >
                  <input
                    type="radio"
                    name={name}
                    value={status.value}
                    checked={checked}
                    onChange={() => onChange(status.value)}
                    aria-describedby={hintId}
                    className="sr-only"
                  />
                  {status.label}
                </label>
                <span id={hintId} className="block text-xs text-muted">
                  {status.hint}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </fieldset>
  )
}
