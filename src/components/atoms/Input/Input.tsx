import { forwardRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { cn } from '../../../lib/cn'

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { className, invalid, 'aria-invalid': ariaInvalid, ...props },
    ref
  ) {
    return (
      <input
        {...props}
        ref={ref}
        aria-invalid={invalid ?? ariaInvalid}
        className={cn('ui-input', className)}
      />
    )
  }
)
