import { useQuery } from '@tanstack/react-query'
import {
  fetchPublicResultDetail,
  fetchPublicResults,
  resultsKeys,
} from './api'
import type { ResultsFilterParams } from './types'

export function usePublicResults(filters: ResultsFilterParams = {}) {
  return useQuery({
    queryKey: resultsKeys.list(filters),
    queryFn: () => fetchPublicResults(filters),
  })
}

export function usePublicResultDetail(eventId: string) {
  return useQuery({
    queryKey: resultsKeys.detail(eventId),
    queryFn: () => fetchPublicResultDetail(eventId),
    enabled: Boolean(eventId),
  })
}
