import { access, hasAccess, routes } from '../router/navigation'
import { authService } from '../services/auth.service'
import { isSessionExpired, useAuthStore } from '../stores/auth.store'

export function useAuth() {
  const session = useAuthStore((state) => state.session)
  const validated = useAuthStore((state) => state.validated)
  const user = session && validated && !isSessionExpired(session.expiresAt) ? session.user : null
  const roles = user?.roles ?? []
  const isAdmin = hasAccess(roles, access.administration)
  const canUsePortal = hasAccess(roles, access.portal)

  return {
    user,
    isAdmin,
    canUsePortal,
    home: isAdmin ? routes.dashboard : canUsePortal ? routes.portal : null,
    login: authService.login,
    logout: authService.logout,
  }
}
