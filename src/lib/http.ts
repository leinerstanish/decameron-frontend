import { useAuthStore } from '../stores/auth.store'
import type { CollectionPage, CollectionView } from '../types/api'

const errorKeys = {
  400: 'web.error.badRequest',
  401: 'web.error.unauthorized',
  403: 'web.error.forbidden',
  404: 'web.error.notFound',
  409: 'web.error.conflict',
  422: 'web.error.validation',
  429: 'web.error.tooManyRequests',
  500: 'web.error.server',
} as const

type ErrorKey = (typeof errorKeys)[keyof typeof errorKeys]
  | 'web.error.network'
  | 'web.error.generic'
  | 'web.error.invalidCredentials'
  | 'web.error.invalidResponse'
  | 'web.error.apiConfiguration'

export class HttpError extends Error {
  readonly status: number | null
  readonly messageKey: ErrorKey
  readonly invalidFields: readonly string[]

  constructor(status: number | null, messageKey: ErrorKey, invalidFields: readonly string[] = []) {
    super(messageKey)
    this.name = 'HttpError'
    this.status = status
    this.messageKey = messageKey
    this.invalidFields = invalidFields
  }
}

type ApiPath = `/${string}`

interface HttpOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: object
  format?: 'json' | 'jsonld'
  auth?: 'bearer' | 'login'
  signal?: AbortSignal
}

const mediaTypes = {
  json: 'application/json',
  jsonld: 'application/ld+json',
}

function getApiUrl(path: ApiPath) {
  const base = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
  if (!base) throw new HttpError(null, 'web.error.apiConfiguration')
  return `${base}${path}`
}

function getInvalidFields(payload: unknown): string[] {
  if (!payload || typeof payload !== 'object' || !('violations' in payload)) return []
  if (!Array.isArray(payload.violations)) return []

  const fields = new Set<string>()
  for (const violation of payload.violations as unknown[]) {
    if (violation && typeof violation === 'object' && 'propertyPath' in violation
      && typeof violation.propertyPath === 'string' && violation.propertyPath) {
      fields.add(violation.propertyPath)
    }
  }
  return [...fields]
}

export function http(path: ApiPath, options: HttpOptions & { response: 'empty' }): Promise<void>
export function http<T>(path: ApiPath, options?: HttpOptions): Promise<T>
export async function http<T>(
  path: ApiPath,
  { method = 'GET', body, format = 'jsonld', auth = 'bearer', signal, response }: HttpOptions & { response?: 'empty' } = {},
): Promise<T | void> {
  const url = getApiUrl(path)
  const token = auth === 'bearer' ? useAuthStore.getState().session?.token : undefined
  const headers = new Headers({ Accept: mediaTypes[format] })
  if (body !== undefined) headers.set('Content-Type', mediaTypes[format])
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let result: Response
  try {
    result = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      redirect: 'error',
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new HttpError(null, 'web.error.network')
  }

  if (!result.ok) {
    if (result.status === 401 && token) {
      useAuthStore.getState().clearSession(token)
    }

    const fallbackKey = result.status >= 500 ? 'web.error.server' : 'web.error.generic'
    const messageKey = result.status === 401 && auth === 'login'
      ? 'web.error.invalidCredentials'
      : errorKeys[result.status as keyof typeof errorKeys] ?? fallbackKey

    const payload: unknown = [400, 422].includes(result.status)
      ? await result.json().catch(() => {
        signal?.throwIfAborted()
        return null
      })
      : null
    throw new HttpError(result.status, messageKey, getInvalidFields(payload))
  }

  if (response === 'empty') return
  if (result.status === 204) throw new HttpError(204, 'web.error.invalidResponse')

  try {
    return await result.json() as T
  } catch (error) {
    if (signal?.aborted) throw error
    throw new HttpError(result.status, 'web.error.invalidResponse')
  }
}

type LegacyView = Omit<CollectionView, 'first' | 'last' | 'previous' | 'next'> & {
  'hydra:first'?: string
  'hydra:last'?: string
  'hydra:previous'?: string
  'hydra:next'?: string
}

interface JsonLdCollection<T> {
  member?: T[]
  totalItems?: number
  view?: CollectionView
  'hydra:member'?: T[]
  'hydra:totalItems'?: number
  'hydra:view'?: LegacyView
}

export async function getCollection<T>(path: ApiPath, signal?: AbortSignal): Promise<CollectionPage<T>> {
  const data = await http<JsonLdCollection<T> | null>(path, { signal })
  const items = data?.member ?? data?.['hydra:member']
  if (!Array.isArray(items)) throw new HttpError(200, 'web.error.invalidResponse')

  const legacyView = data?.['hydra:view']
  const view = data?.view ?? (legacyView && {
    '@id': legacyView['@id'],
    '@type': legacyView['@type'],
    first: legacyView['hydra:first'],
    last: legacyView['hydra:last'],
    previous: legacyView['hydra:previous'],
    next: legacyView['hydra:next'],
  })

  return { items, totalItems: data?.totalItems ?? data?.['hydra:totalItems'], view }
}

export async function collectPages<T>(
  loadPage: (page: number, signal?: AbortSignal) => Promise<CollectionPage<T>>,
  signal?: AbortSignal,
): Promise<T[]> {
  const items: T[] = []
  let page = 1
  let hasNext: boolean

  do {
    signal?.throwIfAborted()
    const result = await loadPage(page, signal)
    items.push(...result.items)
    hasNext = Boolean(result.view?.next)
    page += 1
  } while (hasNext)

  return items
}
