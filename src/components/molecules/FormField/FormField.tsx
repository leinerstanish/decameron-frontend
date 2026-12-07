import { useId, forwardRef } from 'react'
import type { ComponentPropsWithoutRef } from 'react'

import { Input } from '../../atoms/Input/Input'
import { Label } from '../../atoms/Label/Label'

interface FormFieldProps
  extends ComponentPropsWithoutRef<typeof Input> {
  label: string
  error?: string
  description?: string
}

export const FormField = forwardRef<
  HTMLInputElement,
  FormFieldProps
>(function FormField(
  { label, error, description, id, ...props },
  ref
) {
  const generatedId = useId()
  const fieldId = id || generatedId

  const describedBy = [
    description ? `${fieldId}-description` : null,
    error ? `${fieldId}-error` : null,
  ].filter(Boolean).join(' ')

  return (
    <div className="ui-field">
      <Label htmlFor={fieldId}>
        {label}

        {props.required && (
          <span className="ui-field__required">*</span>
        )}
      </Label>

      <Input
        {...props}
        ref={ref}
        id={fieldId}
        invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
      />

      {description && (
        <p
          id={`${fieldId}-description`}
          className="ui-field__description"
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={`${fieldId}-error`}
          role="alert"
          className="ui-field__error"
        >
          {error}
        </p>
      )}
    </div>
  )
})
