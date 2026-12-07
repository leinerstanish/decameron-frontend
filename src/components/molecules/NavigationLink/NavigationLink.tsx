import { NavLink, type NavLinkProps } from 'react-router-dom'
import { Icon, type IconName } from '../../atoms/Icon/Icon'
import { cn } from '../../../lib/cn'

export interface NavigationLinkProps extends Pick<NavLinkProps, 'to' | 'end' | 'onClick'> {
  label: string
  icon?: IconName
  className?: string
}

export function NavigationLink({ label, icon, className, ...props }: NavigationLinkProps) {
  return (
    <NavLink {...props} className={cn('ui-navigation-link', className)}>
      {icon && <Icon name={icon} />}
      <span className="ui-navigation-link__label">{label}</span>
    </NavLink>
  )
}
