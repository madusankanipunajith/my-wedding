interface StepperProps {
  id: string
  labelId: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  describedBy?: string
}

// aria-disabled rather than disabled, so keyboard focus stays on the button at either end.
const stepButton =
  'grid size-12 cursor-pointer place-items-center rounded-full border border-accent text-xl text-primary transition-[opacity,scale] duration-200 active:scale-[0.97] aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:active:scale-100 motion-reduce:translate-none! motion-reduce:scale-none!'

export function Stepper({ id, labelId, value, min, max, onChange, describedBy }: StepperProps) {
  return (
    <div id={id} role="group" aria-labelledby={labelId} aria-describedby={describedBy} className="flex items-center gap-4.5">
      <button
        type="button"
        aria-label="Fewer guests"
        aria-disabled={value <= min}
        className={stepButton}
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        <span aria-hidden="true">&minus;</span>
      </button>
      <output aria-live="polite" className="min-w-6 text-center font-display text-[28px] leading-none font-medium text-ink">
        {value}
      </output>
      <button
        type="button"
        aria-label="More guests"
        aria-disabled={value >= max}
        className={stepButton}
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  )
}
