import type { ReactNode } from 'react'
import { useShake } from './useShake'

interface FieldProps {
  label: string
  /** The input's id for a `<label for>`; omit for groups, which use `labelId` instead. */
  htmlFor?: string
  labelId?: string
  error?: string
  errorId: string
  shakeToken: number
  children: ReactNode
  footer?: ReactNode
}

export function Field({ label, htmlFor, labelId, error, errorId, shakeToken, children, footer }: FieldProps) {
  const scope = useShake<HTMLDivElement>(shakeToken)
  const labelClass = 'label-caps mb-1.5 block text-ink-muted'

  return (
    <div ref={scope} className="mb-5">
      {htmlFor ? (
        <label htmlFor={htmlFor} id={labelId} className={labelClass}>
          {label}
        </label>
      ) : (
        <p id={labelId} className={labelClass}>
          {label}
        </p>
      )}
      {children}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      )}
      {footer}
    </div>
  )
}

const lineInput =
  'peer block min-h-12 w-full border-0 border-b bg-transparent py-2.5 font-body text-body text-ink outline-none transition-colors duration-200 placeholder:text-ink-muted/60'

/** Bottom-border input whose focus underline grows from the centre. */
export function Underline({ invalid, children }: { invalid: boolean; children: (className: string) => ReactNode }) {
  return (
    <div className="relative">
      {children(`${lineInput} ${invalid ? 'border-error' : 'border-border'}`)}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 bg-primary transition-transform duration-[250ms] ease-out-soft peer-focus:scale-x-100 motion-reduce:transition-none"
      />
    </div>
  )
}
