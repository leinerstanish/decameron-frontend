import type { ComponentPropsWithoutRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../../lib/cn'

const badgeVariants = cva('ui-badge', {
  variants: {
    variant: {
      default: '',
      success: 'ui-badge--success',
      warning: 'ui-badge--warning',
      danger: 'ui-badge--danger',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

interface BadgeProps
  extends ComponentPropsWithoutRef<'span'>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ variant, className, ...props }: BadgeProps) {
  return <span {...props} className={cn(badgeVariants({ variant }), className)} />
}
