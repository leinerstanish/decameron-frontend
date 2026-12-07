import { useTranslation } from 'react-i18next'
import { Badge } from '../../atoms/Badge/Badge'

interface StatusBadgeProps {
  status: 'complete' | 'incomplete'
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useTranslation()
  return (
    <Badge className={className} variant={status === 'complete' ? 'success' : 'warning'}>
      {t(`web.page.hotels.status.${status}`)}
    </Badge>
  )
}
