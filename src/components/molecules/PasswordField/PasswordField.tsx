import { useId, useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { FormField } from '../FormField/FormField'

type PasswordFieldProps = Omit<ComponentProps<typeof FormField>, 'type' | 'action' | 'inlineAction'>

export function PasswordField({ id, disabled, ...props }: PasswordFieldProps) {
  const { t } = useTranslation()
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const [visible, setVisible] = useState(false)
  const toggleLabel = t(visible ? 'web.component.password.hide' : 'web.component.password.show')

  return (
    <FormField
      {...props}
      id={fieldId}
      disabled={disabled}
      type={visible ? 'text' : 'password'}
      inlineAction
      action={
        <Button
          variant="ghost"
          size="icon"
          aria-label={toggleLabel}
          disabled={disabled}
          aria-controls={fieldId}
          onClick={() => setVisible((current) => !current)}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} />
        </Button>
      }
    />
  )
}
