import type { ComponentPropsWithRef } from 'react'
import { Select } from '../../atoms/Select/Select'
import { FieldLayout, type FieldLayoutProps } from '../FormField/FieldLayout'

interface SelectFieldProps
  extends ComponentPropsWithRef<typeof Select>, Omit<FieldLayoutProps, 'id' | 'required' | 'describedBy'> {}

export function SelectField({
  label, description, error, id, required,
  'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, invalid,
  ...props
}: SelectFieldProps) {
  return (
    <FieldLayout {...{ label, description, error, id, required, describedBy }}>
      {(controlProps) => (
        <Select
          {...props}
          {...controlProps}
          invalid={error ? true : invalid}
          aria-invalid={controlProps['aria-invalid'] ?? ariaInvalid}
        />
      )}
    </FieldLayout>
  )
}
