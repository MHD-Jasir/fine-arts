import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminPenalties } from '../dev-fixtures-v3'
import type {
  CreatePenaltyPayload,
  DepartmentPenalty,
  ReversePenaltyPayload,
} from './types'

export const adminPenaltyKeys = {
  all: ['admin', 'penalties'] as const,
}

export async function fetchAdminPenalties(): Promise<DepartmentPenalty[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminPenalties
  }
  return apiRequest<DepartmentPenalty[]>('/admin/penalties')
}

export async function createAdminPenalty(
  payload: CreatePenaltyPayload,
): Promise<DepartmentPenalty> {
  return apiRequest<DepartmentPenalty>('/admin/penalties', {
    method: 'POST',
    body: payload,
  })
}

export async function reverseAdminPenalty(
  penaltyId: string,
  payload: ReversePenaltyPayload,
): Promise<DepartmentPenalty> {
  return apiRequest<DepartmentPenalty>(
    `/admin/penalties/${encodeURIComponent(penaltyId)}/reverse`,
    {
      method: 'POST',
      body: payload,
    },
  )
}
