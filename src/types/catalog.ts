import type { Iri, JsonLdResource } from './api'

interface NamedResource extends JsonLdResource {
  id: number
  name: string
}

export interface City extends NamedResource {
  department: string
}

export type RoomType = NamedResource
export type Accommodation = NamedResource

export interface RoomOption extends JsonLdResource {
  id: number
  roomType?: Iri
  accommodation: Iri
}
