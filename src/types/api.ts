export type Iri = string

export interface JsonLdResource {
  '@id': Iri
  '@type': string | string[]
  '@context'?: string | Record<string, unknown>
}

type PaginationLink = 'first' | 'last' | 'previous' | 'next'

export type CollectionView = JsonLdResource & Partial<Record<PaginationLink, Iri>>

export interface CollectionPage<T> {
  items: T[]
  totalItems?: number
  view?: CollectionView
}
