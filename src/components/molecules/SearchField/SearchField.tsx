import { useRef, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { FormField } from '../FormField/FormField'

interface SearchFieldProps
  extends Omit<ComponentProps<typeof FormField>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'label' | 'action' | 'ref'> {
  label?: string
  value: string
  onValueChange: (value: string) => void
}

export function SearchField({ label, value, onValueChange, disabled, readOnly, leading, ...props }: SearchFieldProps) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <FormField
      {...props}
      ref={inputRef}
      label={label ?? t('web.common.button.search')}
      type="search"
      leading={leading ?? <Icon name="search" />}
      value={value}
      disabled={disabled}
      readOnly={readOnly}
      onChange={(event) => onValueChange(event.currentTarget.value)}
      action={
        value && (
          <Button
            variant="outline"
            size="icon"
            aria-label={t('web.component.search.clear')}
            disabled={disabled || readOnly}
            onClick={() => {
              onValueChange('')
              inputRef.current?.focus()
            }}
          >
            <Icon name="close" />
          </Button>
        )
      }
    />
  )
}
