import { Globe } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '../../atoms/Button/Button'

export function LanguageSelector() {
  const { t, i18n } = useTranslation()

  const nextLanguage = i18n.resolvedLanguage === 'en' ? 'es' : 'en'

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => void i18n.changeLanguage(nextLanguage)}
    >
      <Globe className="ui-icon" aria-hidden="true" />

      {t(`web.common.language.${nextLanguage}`)}
    </Button>
  )
}
