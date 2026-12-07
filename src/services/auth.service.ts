import { http } from '../lib/http'
import { notifications } from '../lib/notifications'
import { useAuthStore } from '../stores/auth.store'
import type { AuthSession, AuthUser, LoginInput, LogoutResponse } from '../types/auth'

export const authService = {
  async login(input: LoginInput) {
    const session = await http<AuthSession>('/auth/login', {
      method: 'POST',
      body: input,
      format: 'json',
      auth: 'login',
    })
    useAuthStore.getState().setSession(session)
    if (session.user.roles.some((role) => role === 'ROLE_ADMIN' || role === 'ROLE_USER')) {
      void notifications.success({ titleKey: 'web.notification.auth.login.success' })
    }
    return session
  },

  async me(signal?: AbortSignal) {
    const token = useAuthStore.getState().session?.token
    const user = await http<AuthUser>('/auth/me', { format: 'json', signal })
    if (token) useAuthStore.getState().setUser(token, user)
    return user
  },

  async logout() {
    const token = useAuthStore.getState().session?.token
    try {
      const result = await http<LogoutResponse>('/auth/logout', { method: 'POST', format: 'json' })
      if (token && useAuthStore.getState().session?.token === token) {
        void notifications.success({ titleKey: 'web.notification.auth.logout.success' })
      }
      return result
    } catch (error) {
      if (token && useAuthStore.getState().session?.token === token) {
        void notifications.warning({ messageKey: 'web.notification.auth.logout.warning' })
      }
      throw error
    } finally {
      if (token) useAuthStore.getState().clearSession(token)
    }
  },
}
