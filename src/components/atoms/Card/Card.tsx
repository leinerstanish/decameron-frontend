import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../../../lib/cn'

type CardProps = ComponentPropsWithoutRef<'div'>

export function Card({ className, ...props }: CardProps) {
  return <div {...props} className={cn('ui-card', className)} />
}
