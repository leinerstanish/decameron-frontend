import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useUiStore } from '../../../stores/ui.store'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { WorkspaceNavigation, type WorkspaceNavigationItem } from '../WorkspaceNavigation/WorkspaceNavigation'

interface AdminSidebarProps {
  items: readonly WorkspaceNavigationItem[]
}

export function AdminSidebar({ items }: AdminSidebarProps) {
  const { t } = useTranslation()
  const collapsed = useUiStore((state) => state.sidebarCollapsed)
  const toggleSidebar = useUiStore((state) => state.toggleSidebar)
  const menuId = useId()
  const toggleLabel = t(collapsed ? 'web.component.navigation.expand' : 'web.component.navigation.collapse')

  return (
    <aside className="ui-admin-sidebar" data-collapsed={collapsed}>
      <div className="ui-admin-sidebar__header">
        <span className="ui-admin-sidebar__title">{t('web.component.navigation.admin')}</span>
        <Button
          className="ui-admin-sidebar__toggle"
          variant="ghost"
          size="icon"
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          aria-controls={menuId}
          title={toggleLabel}
          onClick={toggleSidebar}
        >
          <Icon name={collapsed ? 'panelOpen' : 'panelClose'} />
        </Button>
      </div>
      <div id={menuId}><WorkspaceNavigation items={items} /></div>
    </aside>
  )
}
