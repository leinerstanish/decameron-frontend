import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../../lib/cn'

interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  invalid?: boolean
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { className, invalid, 'aria-invalid': ariaInvalid, ...props },
  ref
) {
  return (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      aria-invalid={invalid ?? ariaInvalid}
      className={cn('ui-checkbox', className)}
    />
  )
})
