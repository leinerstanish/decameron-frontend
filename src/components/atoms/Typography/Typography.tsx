import type { HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../../lib/cn'

const typographyVariants = cva('', {
  variants: {
    variant: {
      title: 'ui-page-title',
      subtitle: 'ui-page-subtitle',
      body: '',
    },
  },
  defaultVariants: {
    variant: 'body',
  },
})

interface TypographyProps
  extends HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span'
}

export function Typography({
  as,
  className,
  variant,
  ...props
}: TypographyProps) {
  const Element = as ?? (variant === 'title' ? 'h1' : 'p')

  return (
    <Element {...props} className={cn(typographyVariants({ variant }), className)} />
  )
}
