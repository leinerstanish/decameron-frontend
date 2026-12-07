import { useQuery } from '@tanstack/react-query'
import { collectPages } from '../lib/http'
import { dashboardService } from '../services/dashboard.service'
import { hotelService } from '../services/hotel.service'
import type { Hotel } from '../types/hotel'

export interface HotelInventoryRow {
  hotel: Hotel
  configured: number
  city?: string
}

export function normalizeHotelSearch(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export function useHotelInventory() {
  const hotels = useQuery({
    queryKey: ['hotels', 'all'],
    queryFn: ({ signal }) => collectPages(hotelService.list, signal),
  })
  const dashboard = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: ({ signal }) => dashboardService.summary(signal),
  })

  const incomplete = new Map(dashboard.data?.incompleteHotels.map((hotel) => [hotel.id, hotel]))
  const rows: HotelInventoryRow[] = (hotels.data ?? []).map((hotel) => {
    const summary = incomplete.get(hotel.id)
    return { hotel, configured: summary?.configuredRooms ?? hotel.roomCapacity, city: summary?.city }
  })
  const cities = [...new Set([...incomplete.values()].map((hotel) => hotel.city))]

  return { hotels, dashboard, rows, cities }
}
