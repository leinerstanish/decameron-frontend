import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Typography } from '../../atoms/Typography/Typography'
import { cn } from '../../../lib/cn'

interface EmptyStateProps {
  message?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ message, action, className }: EmptyStateProps) {
  const { t } = useTranslation()
  return (
    <div className={cn('ui-state', className)}>
      <Typography>{message ?? t('web.common.noResults')}</Typography>
      {action}
    </div>
  )
}
