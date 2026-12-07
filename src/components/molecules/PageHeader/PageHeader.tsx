import type { ReactNode } from 'react'
import { Typography } from '../../atoms/Typography/Typography'
import { cn } from '../../../lib/cn'

interface PageHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
  className?: string
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('ui-page-header', className)}>
      <div>
        <Typography variant="title">{title}</Typography>
        {description && <Typography variant="subtitle">{description}</Typography>}
      </div>
      {actions && <div className="ui-page-header__actions">{actions}</div>}
    </header>
  )
}
