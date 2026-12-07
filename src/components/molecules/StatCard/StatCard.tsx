import type { ReactNode } from 'react'
import { Card } from '../../atoms/Card/Card'
import { cn } from '../../../lib/cn'

interface StatCardProps {
  label: string
  value: string | number
  icon: ReactNode
  className?: string
}

export function StatCard({ label, value, icon, className }: StatCardProps) {
  return (
    <Card className={cn('ui-stat-card', className)}>
      <span className="ui-stat-card__icon" aria-hidden="true">{icon}</span>
      <dl>
        <dt className="ui-stat-card__label">{label}</dt>
        <dd className="ui-stat-card__value">{value}</dd>
      </dl>
    </Card>
  )
}
