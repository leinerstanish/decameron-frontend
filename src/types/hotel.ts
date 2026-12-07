import type { Iri, JsonLdResource } from './api'

export interface Hotel extends JsonLdResource {
  id: number
  name: string
  address: string
  taxId: string
  roomCapacity: number
  normalizedName: string
  imageUrl?: string | null
}

export interface HotelInput {
  name: string
  address: string
  taxId: string
  roomCapacity: number
  cityId: number
  imageUrl?: string | null
}

export interface HotelCapacity {
  hotelId: number
  name: string
  roomCapacity: number
  configuredRooms: number
  remainingRooms: number
  configurationPercentage: number
}

export interface HotelRoomConfig extends JsonLdResource {
  id: number
  hotel: Iri
  roomOption: Iri
  quantity: number
}

export interface UpdateHotelRoomConfigInput {
  quantity: number
}

export interface CreateHotelRoomConfigInput extends UpdateHotelRoomConfigInput {
  hotelId: number
  roomOptionId: number
}
