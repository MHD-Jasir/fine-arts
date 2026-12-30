import { useQuery } from '@tanstack/react-query'
import { usePublicRealtimeInvalidation } from '../../../lib/realtime'
import {
  fetchPublicResultDetail,
  fetchPublicResults,
  resultsKeys,
} from './api'
import type { ResultsFilterParams } from './types'

export function usePublicResults(filters: ResultsFilterParams = {}) {
  usePublicRealtimeInvalidation({
    channelName: 'public:results',
    eventName: 'results_updated',
    queryKey: resultsKeys.all,
  })

  return useQuery({
    queryKey: resultsKeys.list(filters),
    queryFn: () => fetchPublicResults(filters),
  })
}

export function usePublicResultDetail(eventId: string) {
  usePublicRealtimeInvalidation({
    channelName: 'public:results',
    eventName: 'results_updated',
    queryKey: resultsKeys.detail(eventId),
    enabled: Boolean(eventId),
  })

  return useQuery({
    queryKey: resultsKeys.detail(eventId),
    queryFn: () => fetchPublicResultDetail(eventId),
    enabled: Boolean(eventId),
  })
}
