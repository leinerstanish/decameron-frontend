import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'

interface SpinnerProps {
  className?: string
  label?: string
  decorative?: boolean
}

export function Spinner({ className, label, decorative = false }: SpinnerProps) {
  const { t } = useTranslation()

  return (
    <span
      className={cn('ui-spinner', className)}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
    >
      {!decorative && <span className="sr-only">{label ?? t('web.common.loading')}</span>}
    </span>
  )
}
