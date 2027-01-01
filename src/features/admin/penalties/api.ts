import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { loadDevStore, makeDevId, updateDevStore } from '../dev-store'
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
    return loadDevStore().penalties
  }
  return apiRequest<DepartmentPenalty[]>('/admin/penalties')
}

export async function createAdminPenalty(
  payload: CreatePenaltyPayload,
): Promise<DepartmentPenalty> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const dept = store.departments.find(
      (d) => d.departmentId === payload.departmentId,
    )
    if (!dept) throw new Error('Department not found.')
    const created: DepartmentPenalty = {
      penaltyId: makeDevId('pen'),
      departmentId: dept.departmentId,
      departmentName: dept.name,
      deductionAmount: payload.deductionAmount,
      remarks: payload.remarks,
      adminName: 'Dev Preview Admin',
      createdAt: new Date().toISOString(),
      reversed: false,
    }
    updateDevStore((prev) => ({
      ...prev,
      penalties: [created, ...prev.penalties],
    }))
    return created
  }
  return apiRequest<DepartmentPenalty>('/admin/penalties', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminPenalty(
  penaltyId: string,
  payload: CreatePenaltyPayload,
): Promise<DepartmentPenalty> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const dept = store.departments.find(
      (d) => d.departmentId === payload.departmentId,
    )
    let updated: DepartmentPenalty | undefined
    updateDevStore((prev) => ({
      ...prev,
      penalties: prev.penalties.map((p) => {
        if (p.penaltyId !== penaltyId) return p
        updated = {
          ...p,
          departmentId: payload.departmentId,
          departmentName: dept ? dept.name : p.departmentName,
          deductionAmount: payload.deductionAmount,
          remarks: payload.remarks,
        }
        return updated
      }),
    }))
    if (!updated) throw new Error('Penalty not found.')
    return updated
  }
  return apiRequest<DepartmentPenalty>(
    `/admin/penalties/${encodeURIComponent(penaltyId)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  )
}

export async function reverseAdminPenalty(
  penaltyId: string,
  payload: ReversePenaltyPayload,
): Promise<DepartmentPenalty> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: DepartmentPenalty | undefined
    updateDevStore((prev) => ({
      ...prev,
      penalties: prev.penalties.map((p) => {
        if (p.penaltyId !== penaltyId) return p
        updated = {
          ...p,
          reversed: true,
          reversalReason: payload.reason,
          reversedAt: new Date().toISOString(),
        }
        return updated
      }),
    }))
    if (!updated) throw new Error('Penalty not found.')
    return updated
  }
  return apiRequest<DepartmentPenalty>(
    `/admin/penalties/${encodeURIComponent(penaltyId)}/reverse`,
    {
      method: 'POST',
      body: payload,
    },
  )
}
