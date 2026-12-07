import { useLayoutEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { navigationFor, routes, type WorkspaceArea } from '../../../router/navigation'
import { useUiStore } from '../../../stores/ui.store'
import { Icon } from '../../atoms/Icon/Icon'
import { AdminSidebar } from '../../organisms/AdminSidebar/AdminSidebar'
import { AppHeader } from '../../organisms/AppHeader/AppHeader'
import { MobileNavigation } from '../../organisms/MobileNavigation/MobileNavigation'
import { PortalNavigation } from '../../organisms/PortalNavigation/PortalNavigation'
import { UserMenu } from '../../organisms/UserMenu/UserMenu'

interface OperationsTemplateProps {
  area: WorkspaceArea
  children: ReactNode
}

export function OperationsTemplate({ area, children }: OperationsTemplateProps) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { key } = useLocation()
  const closeMenu = useUiStore((state) => state.closeMenu)
  const items = navigationFor(area, user?.roles ?? [])
  const isAdministration = area === 'administration'

  useLayoutEffect(() => {
    closeMenu()
  }, [key, closeMenu])

  return (
    <div className="ui-operations-shell">
      {isAdministration && <AdminSidebar items={items} />}
      <div className="ui-operations-shell__content">
        <AppHeader
          brand={
            <Link className="ui-app-header__brand-link" to={isAdministration ? routes.dashboard : routes.portal}>
              <Icon name="building" className="ui-app-header__mark" />
              {t('web.app.name')}
            </Link>
          }
          navigation={!isAdministration && <PortalNavigation items={items} />}
          actions={
            <>
              <UserMenu />
              <MobileNavigation items={items} />
            </>
          }
        />
        <main className="app-container ui-operations-layout">{children}</main>
      </div>
    </div>
  )
}
