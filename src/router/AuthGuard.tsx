import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { routes } from './navigation'

interface AuthGuardProps {
  guestOnly?: boolean
}

export function AuthGuard({ guestOnly = false }: AuthGuardProps) {
  const { home } = useAuth()

  if (guestOnly) return home ? <Navigate to={home} replace /> : <Outlet />
  return home ? <Outlet /> : <Navigate to={routes.login} replace />
}
