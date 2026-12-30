import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../lib/api-client'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      retry: (failureCount, error) => {
        if (error instanceof ApiError) {
          if (error.kind === 'not_configured') return false
          if (error.status !== undefined && error.status >= 400 && error.status < 500) {
            return false
          }
        }
        return failureCount < 2
      },
    },
  },
})
