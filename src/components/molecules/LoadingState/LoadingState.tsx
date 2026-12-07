import { useTranslation } from 'react-i18next'
import { Spinner } from '../../atoms/Spinner/Spinner'
import { cn } from '../../../lib/cn'

interface LoadingStateProps {
  label?: string
  className?: string
}

export function LoadingState({ label, className }: LoadingStateProps) {
  const { t } = useTranslation()
  return (
    <div className={cn('ui-state ui-state--loading', className)} role="status">
      <Spinner decorative />
      <span>{label ?? t('web.common.loading')}</span>
    </div>
  )
}
