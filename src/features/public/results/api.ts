import { env, isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { devResultDetailFixture, devResultsFixture } from '../dev-fixtures'
import type {
  PublicEventResultDetail,
  PublicResultSummary,
  ResultsFilterParams,
} from './types'

export const resultsKeys = {
  all: ['results'] as const,
  list: (filters: ResultsFilterParams) => ['results', filters] as const,
  detail: (eventId: string) => ['publicResult', eventId] as const,
}

export async function fetchPublicResults(
  filters: ResultsFilterParams = {},
): Promise<PublicResultSummary[]> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    return devResultsFixture.filter((item) => {
      if (
        filters.search &&
        !item.eventName.toLowerCase().includes(filters.search.toLowerCase())
      ) {
        return false
      }
      if (filters.category && item.category !== filters.category) return false
      if (filters.stageType && item.stageType !== filters.stageType) return false
      if (filters.classification && item.classification !== filters.classification) {
        return false
      }
      return true
    })
  }

  return apiRequest<PublicResultSummary[]>('/results', {
    params: {
      search: filters.search,
      category: filters.category,
      stageType: filters.stageType,
      classification: filters.classification,
      department: filters.department,
      student: filters.student,
    },
  })
}

export async function fetchPublicResultDetail(
  eventId: string,
): Promise<PublicEventResultDetail> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    const found = devResultDetailFixture[eventId]
    if (found) return found
  }

  return apiRequest<PublicEventResultDetail>(`/results/${encodeURIComponent(eventId)}`)
}
