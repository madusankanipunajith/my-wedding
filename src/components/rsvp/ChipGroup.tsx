import { useRef, type KeyboardEvent } from 'react'

export interface ChipOption<T extends string> {
  value: T
  label: string
}

interface ChipGroupProps<T extends string> {
  id: string
  labelId: string
  options: readonly ChipOption<T>[]
  value: T | null
  onChange: (value: T) => void
  invalid: boolean
  describedBy?: string
}

const NEXT_KEYS = ['ArrowRight', 'ArrowDown']
const PREV_KEYS = ['ArrowLeft', 'ArrowUp']

/** Toggle chips that behave as a radio group: one tab stop, arrow keys move and select. */
export function ChipGroup<T extends string>({
  id,
  labelId,
  options,
  value,
  onChange,
  invalid,
  describedBy,
}: ChipGroupProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const selected = options.findIndex((o) => o.value === value)

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let target: number
    if (NEXT_KEYS.includes(event.key)) target = (index + 1) % options.length
    else if (PREV_KEYS.includes(event.key)) target = (index - 1 + options.length) % options.length
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = options.length - 1
    else return
    event.preventDefault()
    onChange(options[target].value)
    refs.current[target]?.focus()
  }

  return (
    <div
      id={id}
      role="radiogroup"
      aria-labelledby={labelId}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      className="flex gap-2.5"
    >
      {options.map((option, i) => {
        const checked = i === selected
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (selected === -1 && i === 0) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`min-h-12 flex-1 cursor-pointer rounded-full border px-4 font-body text-body text-ink transition-[background-color,border-color] duration-200 ${
              checked
                ? 'border-primary bg-highlight-soft'
                : invalid
                  ? 'border-error bg-transparent'
                  : 'border-border bg-transparent hover:border-accent'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
