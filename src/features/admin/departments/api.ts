import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { loadDevStore, makeDevId, updateDevStore } from '../dev-store'
import type { AdminDepartment, DepartmentPayload } from './types'

export const adminDepartmentKeys = {
  all: ['admin', 'departments'] as const,
}

export async function fetchAdminDepartments(): Promise<AdminDepartment[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return loadDevStore().departments
  }
  return apiRequest<AdminDepartment[]>('/admin/departments')
}

export async function createAdminDepartment(
  payload: DepartmentPayload,
): Promise<AdminDepartment> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const created: AdminDepartment = {
      departmentId: makeDevId('dept'),
      name: payload.name,
      code: payload.code,
      displayOrder: payload.displayOrder,
      active: true,
    }
    updateDevStore((prev) => ({
      ...prev,
      departments: [...prev.departments, created],
    }))
    return created
  }
  return apiRequest<AdminDepartment>('/admin/departments', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminDepartment(
  departmentId: string,
  payload: DepartmentPayload,
): Promise<AdminDepartment> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminDepartment | undefined
    updateDevStore((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => {
        if (d.departmentId !== departmentId) return d
        updated = { ...d, ...payload }
        return updated
      }),
    }))
    if (!updated) throw new Error('Department not found.')
    return updated
  }
  return apiRequest<AdminDepartment>(
    `/admin/departments/${encodeURIComponent(departmentId)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  )
}

export async function setAdminDepartmentStatus(
  departmentId: string,
  active: boolean,
): Promise<AdminDepartment> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminDepartment | undefined
    updateDevStore((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => {
        if (d.departmentId !== departmentId) return d
        updated = { ...d, active }
        return updated
      }),
    }))
    if (!updated) throw new Error('Department not found.')
    return updated
  }
  return apiRequest<AdminDepartment>(
    `/admin/departments/${encodeURIComponent(departmentId)}/status`,
    {
      method: 'PATCH',
      body: { active },
    },
  )
}
