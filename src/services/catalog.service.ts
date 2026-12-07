import { getCollection } from '../lib/http'
import type { Accommodation, City, RoomOption, RoomType } from '../types/catalog'

export const catalogService = {
  cities(page = 1, signal?: AbortSignal) {
    return getCollection<City>(`/cities?page=${page}`, signal)
  },

  roomTypes(page = 1, signal?: AbortSignal) {
    return getCollection<RoomType>(`/room-types?page=${page}`, signal)
  },

  accommodations(page = 1, signal?: AbortSignal) {
    return getCollection<Accommodation>(`/accommodations?page=${page}`, signal)
  },

  roomOptions(page = 1, signal?: AbortSignal) {
    return getCollection<RoomOption>(`/room-options?page=${page}`, signal)
  },
}
