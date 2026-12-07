import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ErrorState } from '../components/molecules/ErrorState/ErrorState'
import { LoadingState } from '../components/molecules/LoadingState/LoadingState'
import { AdminLayout } from '../components/templates/AdminLayout/AdminLayout'
import { PortalLayout } from '../components/templates/PortalLayout/PortalLayout'
import { useAuth } from '../hooks/useAuth'
import { HttpError } from '../lib/http'
import { queryClient } from '../lib/queryClient'
import { authService } from '../services/auth.service'
import { isSessionExpired, useAuthStore } from '../stores/auth.store'
import { AuthGuard } from './AuthGuard'
import { RoleGuard } from './RoleGuard'
import { access, routes } from './navigation'

const HotelFormPage = lazy(() => import('../pages/admin/CreateHotelPage'))
const RoomConfigurationPage = lazy(() => import('../pages/admin/RoomConfigurationPage'))
const HotelDetailPage = lazy(() => import('../pages/admin/HotelDetailPage'))
const HotelsPage = lazy(() => import('../pages/admin/HotelsPage'))
const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const PortalPage = lazy(() => import('../pages/portal/PortalPage'))
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage').then(
  ({ DashboardPage }) => ({ default: DashboardPage }),
))

function HomeRedirect() {
  const { home } = useAuth()
  return <Navigate to={home ?? routes.login} replace />
}

function SessionRoutes() {
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.session?.token)
  const expiresAt = useAuthStore((state) => state.session?.expiresAt)
  const validated = useAuthStore((state) => state.validated)
  const [failure, setFailure] = useState<{ token: string; key: string } | null>(null)
  const expired = expiresAt !== undefined && isSessionExpired(expiresAt)

  useEffect(() => {
    if (!token || expiresAt === undefined) return

    const expire = () => {
      if (isSessionExpired(expiresAt)) useAuthStore.getState().clearSession(token)
    }
    const timeout = window.setTimeout(expire, expired ? 0 : Math.max(0, Date.parse(expiresAt) - Date.now()))
    window.addEventListener('focus', expire)
    return () => {
      window.clearTimeout(timeout)
      window.removeEventListener('focus', expire)
    }
  }, [token, expiresAt, expired])

  useEffect(() => {
    if (!token || expiresAt === undefined || validated || expired || failure?.token === token) return

    const controller = new AbortController()
    void authService.me(controller.signal).catch((error: unknown) => {
      if (controller.signal.aborted || useAuthStore.getState().session?.token !== token) return
      setFailure({ token, key: error instanceof HttpError ? error.messageKey : 'web.error.generic' })
    })
    return () => controller.abort()
  }, [token, expiresAt, validated, expired, failure])

  if (token && expired) return <LoadingState />
  if (token && !validated) {
    return failure?.token === token
      ? <ErrorState message={t(failure.key)} onRetry={() => setFailure(null)} />
      : <LoadingState />
  }

  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route index element={<HomeRedirect />} />
        <Route element={<AuthGuard guestOnly />}>
          <Route path={routes.login} element={<LoginPage />} />
        </Route>
        <Route element={<AuthGuard />}>
          <Route element={<RoleGuard role={access.administration} />}>
            <Route element={<AdminLayout />}>
              <Route path={routes.dashboard} element={<DashboardPage />} />
              <Route path={routes.hotels} element={<HotelsPage />} />
              <Route path={routes.createHotel} element={<HotelFormPage key="create" />} />
              <Route path={routes.editHotel} element={<HotelFormPage key="edit" />} />
              <Route path={routes.hotelDetail} element={<HotelDetailPage />} />
              <Route path={routes.hotelRooms} element={<RoomConfigurationPage />} />
            </Route>
          </Route>
          <Route element={<RoleGuard role={access.portal} />}>
            <Route element={<PortalLayout />}>
              <Route path={routes.portal} element={<PortalPage />} />
              <Route path={routes.portalHotel} element={<HotelDetailPage readOnly />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </Suspense>
  )
}

export function AppRouter() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SessionRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
