import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useUiStore, type FloatingMenuName } from '../../../stores/ui.store'
import { cn } from '../../../lib/cn'
import { Button } from '../../atoms/Button/Button'

interface FloatingMenuProps {
  name: FloatingMenuName
  label: string
  trigger: ReactNode
  className?: string
  children: ReactNode
}

export function FloatingMenu({ name, label, trigger, className, children }: FloatingMenuProps) {
  const open = useUiStore((state) => state.activeMenu === name)
  const toggleMenu = useUiStore((state) => state.toggleMenu)
  const closeMenu = useUiStore((state) => state.closeMenu)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) closeMenu()
    }

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      closeMenu()
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
    }
  }, [open, closeMenu])

  return (
    <div
      className={cn('ui-floating-menu', className)}
      ref={rootRef}
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) closeMenu()
      }}
    >
      <Button
        ref={triggerRef}
        className="ui-floating-menu__trigger"
        variant="ghost"
        size="sm"
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => toggleMenu(name)}
      >
        {trigger}
      </Button>
      <div id={panelId} className="ui-glass ui-floating-menu__panel" hidden={!open}>
        {children}
      </div>
    </div>
  )
}
