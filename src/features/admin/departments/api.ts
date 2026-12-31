import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminDepartments } from '../dev-fixtures'
import type { AdminDepartment, DepartmentPayload } from './types'

export const adminDepartmentKeys = {
  all: ['admin', 'departments'] as const,
}

export async function fetchAdminDepartments(): Promise<AdminDepartment[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminDepartments
  }
  return apiRequest<AdminDepartment[]>('/admin/departments')
}

export async function createAdminDepartment(
  payload: DepartmentPayload,
): Promise<AdminDepartment> {
  return apiRequest<AdminDepartment>('/admin/departments', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminDepartment(
  departmentId: string,
  payload: DepartmentPayload,
): Promise<AdminDepartment> {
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
  return apiRequest<AdminDepartment>(
    `/admin/departments/${encodeURIComponent(departmentId)}/status`,
    {
      method: 'PATCH',
      body: { active },
    },
  )
}
