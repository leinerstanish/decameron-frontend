import type { ReactNode } from 'react'
import { LanguageSelector } from '../../molecules/LanguageSelector/LanguageSelector'

interface AppHeaderProps {
  brand: ReactNode
  navigation?: ReactNode
  actions?: ReactNode
}

export function AppHeader({ brand, navigation, actions }: AppHeaderProps) {
  return (
    <header className="ui-app-header">
      <div className="ui-glass ui-app-header__content">
        <div className="ui-app-header__brand">{brand}</div>
        {navigation}
        <div className="ui-app-header__actions">
          <LanguageSelector />
          {actions}
        </div>
      </div>
    </header>
  )
}
