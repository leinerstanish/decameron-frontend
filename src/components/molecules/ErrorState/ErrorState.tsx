import { useTranslation } from 'react-i18next'
import { Button } from '../../atoms/Button/Button'
import { Typography } from '../../atoms/Typography/Typography'
import { cn } from '../../../lib/cn'

interface ErrorStateProps {
  message?: string
  onRetry: () => void
  className?: string
}

export function ErrorState({ message, onRetry, className }: ErrorStateProps) {
  const { t } = useTranslation()
  return (
    <div className={cn('ui-state', className)}>
      <Typography role="alert">{message ?? t('web.error.generic')}</Typography>
      <Button variant="outline" onClick={onRetry}>{t('web.common.button.retry')}</Button>
    </div>
  )
}
