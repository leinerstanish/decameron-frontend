import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Input } from '../../atoms/Input/Input'
import { FieldLayout, type FieldLayoutProps } from './FieldLayout'

interface FormFieldProps
  extends ComponentPropsWithRef<typeof Input>, Omit<FieldLayoutProps, 'id' | 'required' | 'describedBy'> {
  action?: ReactNode
  inlineAction?: boolean
  leading?: ReactNode
}

export function FormField({
  label, description, error, id, required, action, inlineAction, leading,
  'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, invalid,
  ...props
}: FormFieldProps) {
  return (
    <FieldLayout {...{ label, description, error, id, required, describedBy, action, inlineAction, leading }}>
      {(controlProps) => (
        <Input
          {...props}
          {...controlProps}
          invalid={error ? true : invalid}
          aria-invalid={controlProps['aria-invalid'] ?? ariaInvalid}
        />
      )}
    </FieldLayout>
  )
}
