import { useTranslation } from 'react-i18next'
import { useUiStore } from '../../../stores/ui.store'
import { Icon } from '../../atoms/Icon/Icon'
import { FloatingMenu } from '../../molecules/FloatingMenu/FloatingMenu'
import { WorkspaceNavigation, type WorkspaceNavigationItem } from '../WorkspaceNavigation/WorkspaceNavigation'

interface MobileNavigationProps {
  items: readonly WorkspaceNavigationItem[]
}

export function MobileNavigation({ items }: MobileNavigationProps) {
  const { t } = useTranslation()
  const closeMenu = useUiStore((state) => state.closeMenu)

  return (
    <FloatingMenu name="mobile" className="ui-mobile-navigation"
      label={t('web.component.navigation.label')} trigger={<Icon name="menu" />}>
      <WorkspaceNavigation items={items} onNavigate={closeMenu} />
    </FloatingMenu>
  )
}
