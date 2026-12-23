import { useId } from 'react'
import type { ComponentProps, ReactNode } from 'react'

export interface TextInputProps extends Omit<ComponentProps<'input'>, 'prefix'> {
  /** Label shown above the field. */
  label?: ReactNode
  /** Hint shown below the field. In the error state it turns red — use it for the error message. */
  hint?: ReactNode
  /** Error state: red border and red hint. */
  error?: boolean
  /** 16px icon or short text before the value. */
  prefix?: ReactNode
  /** 16px icon or short text after the value. */
  suffix?: ReactNode
}

// `type="search"` fields take the search shape (a pill in Duo); every other field
// takes the form-field shape. See themes/COMPONENT_TOKENS.md.

// Spec: projects/e-approval/components/text-input.md
export const fieldLabel = 'text-support-label text-tertiary'
export const fieldHint = 'text-support-caption text-tertiary'
export const fieldHintError = 'text-support-caption text-danger'
// The field box takes exactly one edge colour, so the error border is never
// overridden by the default one. Focus comes from the theme (`focus-ring`):
// Classic a 2px outline with a gap, Duo a soft halo; the edge turns --border-focus,
// or stays red in the error state.
export const fieldShell = 'rounded-field inset-ring'
export const fieldEdge = 'inset-ring-primary-subtle'
export const fieldEdgeError = 'inset-ring-danger'
export const fieldBox = (error: boolean) =>
  `${fieldShell} bg-primary has-disabled:cursor-not-allowed has-disabled:bg-disabled focus-within:focus-ring ` +
  (error ? fieldEdgeError : `${fieldEdge} focus-within:inset-ring-focus`)
export const fieldText =
  'min-w-0 flex-1 bg-transparent text-body-small-regular text-primary outline-none placeholder:text-tertiary ' +
  'disabled:cursor-not-allowed disabled:text-tertiary disabled:placeholder:text-disabled'

export function TextInput({ label, hint, error = false, prefix, suffix, id, className = '', type, ...rest }: TextInputProps) {
  const auto = useId()
  const inputId = id ?? auto
  const hintId = hint != null ? `${inputId}-hint` : undefined
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label != null && <label htmlFor={inputId} className={fieldLabel}>{label}</label>}
      <div className={`flex h-field items-center gap-1 px-field-padding text-primary ${type === 'search' ? fieldBox(error).replace('rounded-field', 'rounded-search') : fieldBox(error)}`}>
        {prefix}
        <input id={inputId} type={type} aria-invalid={error || undefined} aria-describedby={hintId} className={fieldText} {...rest} />
        {suffix}
      </div>
      {hint != null && <p id={hintId} className={error ? fieldHintError : fieldHint}>{hint}</p>}
    </div>
  )
}
