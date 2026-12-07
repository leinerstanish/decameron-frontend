import { useId, type AriaAttributes, type ReactNode } from 'react'
import { Label } from '../../atoms/Label/Label'
import { cn } from '../../../lib/cn'

export interface FieldLayoutProps {
  id?: string
  label: string
  description?: string
  error?: string
  required?: boolean
  describedBy?: string
}

interface FieldControlProps {
  id: string
  required?: boolean
  'aria-describedby'?: string
  'aria-invalid'?: AriaAttributes['aria-invalid']
}

interface LayoutProps extends FieldLayoutProps {
  action?: ReactNode
  inlineAction?: boolean
  leading?: ReactNode
  children: (props: FieldControlProps) => ReactNode
}

export function FieldLayout({
  id,
  label,
  description,
  error,
  required,
  describedBy,
  action,
  inlineAction,
  leading,
  children,
}: LayoutProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const descriptionId = description ? `${fieldId}-description` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const control = children({
    id: fieldId,
    required,
    'aria-describedby': [describedBy, descriptionId, errorId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': error ? true : undefined,
  })

  return (
    <div className="ui-field">
      <Label htmlFor={fieldId}>
        {label}
        {required && <span className="ui-field__required" aria-hidden="true">*</span>}
      </Label>
      {leading || action ? (
        <div className={cn(
          'ui-field__controls',
          leading && 'ui-field__controls--with-icon',
          inlineAction && action && 'ui-field__controls--inline-action',
        )}>
          {leading && <span className="ui-field__icon" aria-hidden="true">{leading}</span>}
          {control}
          {action}
        </div>
      ) : control}
      {description && <p id={descriptionId} className="ui-field__description">{description}</p>}
      {error && <p id={errorId} className="ui-field__error" role="alert">{error}</p>}
    </div>
  )
}
