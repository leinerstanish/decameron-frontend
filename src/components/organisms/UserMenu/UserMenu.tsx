import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../../hooks/useAuth'
import { Button } from '../../atoms/Button/Button'
import { Icon } from '../../atoms/Icon/Icon'
import { FloatingMenu } from '../../molecules/FloatingMenu/FloatingMenu'

export function UserMenu() {
  const { t } = useTranslation()
  const { user, isAdmin, logout } = useAuth()
  const [signingOut, setSigningOut] = useState(false)
  if (!user) return null

  const role = t(isAdmin ? 'web.page.auth.login.role.admin' : 'web.page.auth.login.role.viewer')

  async function signOut() {
    setSigningOut(true)
    try {
      await logout()
    } catch {
      // El servicio limpia la sesión local y avisa si falla la revocación.
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <FloatingMenu
      name="user"
      label={t('web.component.navigation.userMenu', { name: user.fullName })}
      trigger={<><Icon name="user" /><span className="ui-user-menu__trigger-name">{user.fullName}</span></>}
    >
      <div className="ui-user-menu__profile">
        <p>{user.fullName}</p>
        <p>{role}</p>
      </div>
      <Button variant="ghost" onClick={signOut} loading={signingOut}>
        <Icon name="logOut" />
        {t('web.common.button.logout')}
      </Button>
    </FloatingMenu>
  )
}
