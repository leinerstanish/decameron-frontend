import { forwardRef, type SelectHTMLAttributes } from 'react'
import { cn } from '../../../lib/cn'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, invalid, 'aria-invalid': ariaInvalid, ...props },
  ref
) {
  return (
    <select
      {...props}
      ref={ref}
      aria-invalid={invalid ?? ariaInvalid}
      className={cn('ui-input', className)}
    />
  )
})
