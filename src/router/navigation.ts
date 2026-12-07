import { generatePath } from 'react-router-dom'
import type { WorkspaceNavigationItem } from '../components/organisms/WorkspaceNavigation/WorkspaceNavigation'

export const routes = {
  login: '/login',
  dashboard: '/admin/dashboard',
  hotels: '/admin/hotels',
  createHotel: '/admin/hotels/new',
  editHotel: '/admin/hotels/:hotelId/edit',
  hotelDetail: '/admin/hotels/:hotelId',
  hotelRooms: '/admin/hotels/:hotelId/rooms',
  portal: '/portal',
  portalHotel: '/portal/hotels/:hotelId',
} as const

export function hotelDetailPath(hotelId: number) {
  return generatePath(routes.hotelDetail, { hotelId: String(hotelId) })
}

export function hotelEditPath(hotelId: number) {
  return generatePath(routes.editHotel, { hotelId: String(hotelId) })
}

export function hotelRoomsPath(hotelId: number) {
  return generatePath(routes.hotelRooms, { hotelId: String(hotelId) })
}

export function portalHotelPath(hotelId: number) {
  return generatePath(routes.portalHotel, { hotelId: String(hotelId) })
}

export const access = {
  administration: 'ROLE_ADMIN',
  portal: 'ROLE_USER',
} as const

export type AccessRole = (typeof access)[keyof typeof access]
export type WorkspaceArea = keyof typeof access

export function hasAccess(roles: readonly string[], role: AccessRole) {
  return roles.includes(role) || (role === access.portal && roles.includes(access.administration))
}

const links = {
  dashboard: {
    id: 'dashboard', labelKey: 'web.component.sidebar.dashboard', to: routes.dashboard, icon: 'dashboard',
    role: access.administration,
  },
  hotels: {
    id: 'hotels', labelKey: 'web.component.sidebar.hotels', to: routes.hotels, icon: 'building',
    role: access.administration,
  },
  portal: {
    id: 'portal', labelKey: 'web.component.sidebar.portal', to: routes.portal, icon: 'globe',
    role: access.portal,
  },
} satisfies Record<string, WorkspaceNavigationItem & { role: AccessRole }>

export function navigationFor(area: WorkspaceArea, roles: readonly string[]): WorkspaceNavigationItem[] {
  const items = area === 'administration'
    ? [links.dashboard, links.hotels, links.portal]
    : [links.portal, links.dashboard]

  return items.flatMap(({ role, ...item }) => hasAccess(roles, role) ? [item] : [])
}
