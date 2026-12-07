import { useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cn } from '../../../lib/cn'

interface ImageProps extends Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> {
  src?: string | null
  alt: string
  fallback: ReactNode
}

export function Image({ src, alt, fallback, className, onError, ...props }: ImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null)

  if (!src || failedSource === src) {
    return <span className={cn('ui-image-fallback', className)} role={alt ? 'img' : undefined}
      aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>{fallback}</span>
  }

  return (
    <img {...props} src={src} alt={alt} className={cn('ui-image', className)} onError={(event) => {
      setFailedSource(src)
      onError?.(event)
    }} />
  )
}
