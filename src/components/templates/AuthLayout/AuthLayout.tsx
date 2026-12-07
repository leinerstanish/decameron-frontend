import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../atoms/Icon/Icon'
import { Typography } from '../../atoms/Typography/Typography'

interface AuthLayoutProps {
  children: ReactNode
  imageSrc?: `/images/auth/${string}`
}

export function AuthLayout({ children, imageSrc }: AuthLayoutProps) {
  const { t } = useTranslation()

  return (
    <main className="ui-auth-layout">
      <aside className="ui-auth-layout__brand-panel">
        {imageSrc && <img className="ui-auth-layout__photo" src={imageSrc} alt="" />}
        <header className="ui-auth-layout__brand">
          <span className="ui-auth-layout__brand-mark"><Icon name="building" /></span>
          <div>
            <p>{t('web.app.name')}</p>
            <p className="ui-auth-layout__tagline">{t('web.page.auth.brand.tagline')}</p>
          </div>
        </header>
        <div className="ui-auth-layout__intro">
          <span className="ui-auth-layout__badge">
            <Icon name="shield" />
            {t('web.page.auth.brand.badge')}
          </span>
          <Typography className="ui-auth-layout__headline">{t('web.page.auth.brand.headline')}</Typography>
          <Typography className="ui-auth-layout__description">{t('web.page.auth.brand.description')}</Typography>
        </div>
        <footer className="ui-auth-layout__footer">
          <span>{t('web.page.auth.brand.department')}</span>
          <span>{t('web.page.auth.brand.access')}</span>
        </footer>
      </aside>
      <div className="ui-auth-layout__content">{children}</div>
    </main>
  )
}
