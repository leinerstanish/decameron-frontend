import { useTranslation } from 'react-i18next'
import { cn } from '../../../lib/cn'

interface ProgressBarProps {
  configured: number
  capacity: number
  className?: string
}

export function ProgressBar({ configured, capacity, className }: ProgressBarProps) {
  const { t } = useTranslation()
  const maximum = Math.max(0, capacity)
  const current = Math.max(0, configured)
  const remaining = Math.max(0, maximum - current)
  const configuredLabel = t('web.component.progress.configured', { quantity: current })
  const remainingLabel = t('web.component.progress.remaining', { quantity: remaining })

  return (
    <div className={cn('ui-progress', className)}>
      <div className="ui-progress__labels">
        <span>{configuredLabel}</span>
        <span>{remainingLabel}</span>
      </div>
      <progress
        className="ui-progress__bar"
        max={maximum || 1}
        value={maximum ? Math.min(current, maximum) : 0}
        aria-label={t('web.component.progress.label')}
        aria-valuetext={`${configuredLabel}. ${remainingLabel}`}
      />
    </div>
  )
}
