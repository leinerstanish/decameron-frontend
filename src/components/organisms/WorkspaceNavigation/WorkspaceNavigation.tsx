import { useTranslation } from 'react-i18next'
import { NavigationLink, type NavigationLinkProps } from '../../molecules/NavigationLink/NavigationLink'

export interface WorkspaceNavigationItem extends Omit<NavigationLinkProps, 'label' | 'className' | 'onClick'> {
  id: string
  labelKey: string
}

interface WorkspaceNavigationProps {
  items: readonly WorkspaceNavigationItem[]
  onNavigate?: () => void
}

export function WorkspaceNavigation({ items, onNavigate }: WorkspaceNavigationProps) {
  const { t } = useTranslation()

  return (
    <nav className="ui-workspace-navigation" aria-label={t('web.component.navigation.label')}>
      <ul className="ui-workspace-navigation__list">
        {items.map(({ id, labelKey, ...link }) => (
          <li key={id}><NavigationLink {...link} label={t(labelKey)} onClick={onNavigate} /></li>
        ))}
      </ul>
    </nav>
  )
}
