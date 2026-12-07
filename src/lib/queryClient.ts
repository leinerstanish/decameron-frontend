import { QueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/auth.store'
import { HttpError } from './http'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => failureCount < 1 && error instanceof HttpError
        && (error.messageKey === 'web.error.network' || (error.status ?? 0) >= 500),
    },
    mutations: { retry: false },
  },
})

useAuthStore.subscribe((state, previousState) => {
  if (state.session?.token !== previousState.session?.token) {
    queryClient.clear()
  }
})
