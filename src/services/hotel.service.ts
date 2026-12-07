import { getCollection, http } from '../lib/http'
import type { CreateHotelRoomConfigInput, Hotel, HotelCapacity, HotelInput, HotelRoomConfig, UpdateHotelRoomConfigInput } from '../types/hotel'

export const hotelService = {
  list(page = 1, signal?: AbortSignal) {
    return getCollection<Hotel>(`/hotels?page=${page}`, signal)
  },

  get(id: number, signal?: AbortSignal) {
    return http<Hotel>(`/hotels/${id}`, { signal })
  },

  create(input: HotelInput) {
    return http<Hotel>('/hotels', { method: 'POST', body: input })
  },

  update(id: number, input: HotelInput) {
    return http<Hotel>(`/hotels/${id}`, { method: 'PUT', body: input })
  },

  remove(id: number) {
    return http(`/hotels/${id}`, { method: 'DELETE', response: 'empty' })
  },

  capacity(id: number, signal?: AbortSignal) {
    return http<HotelCapacity>(`/hotels/${id}/capacity`, { format: 'json', signal })
  },

  listRoomConfigs(hotelId: number, signal?: AbortSignal) {
    return getCollection<HotelRoomConfig>(`/hotels/${hotelId}/room-configs`, signal)
  },

  createRoomConfig(input: CreateHotelRoomConfigInput) {
    return http<HotelRoomConfig>('/hotel-room-configs', { method: 'POST', body: input })
  },

  removeRoomConfig(configId: number) {
    return http(`/hotel-room-configs/${configId}`, { method: 'DELETE', response: 'empty' })
  },

  updateRoomConfig(configId: number, input: UpdateHotelRoomConfigInput) {
    return http<HotelRoomConfig>(`/hotel-room-configs/${configId}`, { method: 'PUT', body: input })
  },
}
