import { useQuery } from '@tanstack/react-query'
import { collectPages } from '../lib/http'
import { catalogService } from '../services/catalog.service'

export function useRoomOptionCatalog(enabled = true) {
  return useQuery({
    queryKey: ['catalog', 'room-options', 'with-labels'],
    enabled,
    queryFn: async ({ signal }) => {
      const options = await collectPages(catalogService.roomOptions, signal)
      const [types, accommodations] = await Promise.all([
        collectPages(catalogService.roomTypes, signal),
        collectPages(catalogService.accommodations, signal),
      ])
      const typeNames = new Map(types.map((type) => [type['@id'], type.name]))
      const accommodationNames = new Map(accommodations.map((item) => [item['@id'], item.name]))

      return options.map((option) => ({
        id: option.id,
        iri: option['@id'],
        typeIri: option.roomType,
        type: option.roomType ? typeNames.get(option.roomType) : undefined,
        accommodation: accommodationNames.get(option.accommodation),
      }))
    },
  })
}
