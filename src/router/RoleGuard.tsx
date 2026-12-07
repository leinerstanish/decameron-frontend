import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { hasAccess, routes, type AccessRole } from './navigation'

interface RoleGuardProps {
  role: AccessRole
}

export function RoleGuard({ role }: RoleGuardProps) {
  const { home, user } = useAuth()
  const allowed = hasAccess(user?.roles ?? [], role)

  return allowed ? <Outlet /> : <Navigate to={home ?? routes.login} replace />
}
