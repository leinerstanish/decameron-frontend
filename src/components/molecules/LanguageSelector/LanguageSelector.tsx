import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'

interface LanguageSelectorProps {
  className?: string
}

export function LanguageSelector({ className }: LanguageSelectorProps) {
  const { t, i18n } = useTranslation()
  const nextLanguage = i18n.resolvedLanguage === 'en' ? 'es' : 'en'

  return (
    <Button
      className={className}
      variant="ghost"
      size="sm"
      onClick={() => void i18n.changeLanguage(nextLanguage)}
    >
      <Icon name="globe" />
      {t(`web.common.language.${nextLanguage}`)}
    </Button>
  )
}
