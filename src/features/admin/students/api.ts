import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminStudentDetail, devAdminStudents } from '../dev-fixtures'
import type {
  AdminStudent,
  AdminStudentDetail,
  AdminStudentListParams,
  CreateStudentPayload,
  PaginatedResponse,
  UpdateStudentPayload,
} from './types'

export const adminStudentKeys = {
  all: ['admin', 'students'] as const,
  list: (params: AdminStudentListParams) => ['admin', 'students', 'list', params] as const,
  lookup: (search: string, filters?: { departmentId?: string; year?: string; gender?: string }) =>
    ['admin', 'students', 'lookup', search, filters] as const,
  detail: (studentId: string) => ['admin', 'students', 'detail', studentId] as const,
}

export async function fetchAdminStudents(
  params: AdminStudentListParams = {},
): Promise<PaginatedResponse<AdminStudent>> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminStudents
  }
  return apiRequest<PaginatedResponse<AdminStudent>>('/admin/students', {
    params: {
      search: params.search,
      departmentId: params.departmentId,
      year: params.year,
      gender: params.gender,
      active: params.active,
      page: params.page,
      pageSize: params.pageSize,
      sortBy: params.sortBy,
      sortOrder: params.sortOrder,
    },
  })
}

export async function lookupAdminStudents(
  search: string,
  filters?: { departmentId?: string; year?: string; gender?: string },
): Promise<AdminStudent[]> {
  const res = await fetchAdminStudents({
    search: search.trim() || undefined,
    departmentId: filters?.departmentId,
    year: (filters?.year as AdminStudentListParams['year']) || undefined,
    gender: (filters?.gender as AdminStudentListParams['gender']) || undefined,
    active: 'true',
    page: 1,
    pageSize: 15,
  })
  return res.items
}

export async function fetchAdminStudentDetail(
  studentId: string,
): Promise<AdminStudentDetail> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return { ...devAdminStudentDetail, studentId }
  }
  return apiRequest<AdminStudentDetail>(
    `/admin/students/${encodeURIComponent(studentId)}`,
  )
}

export async function createAdminStudent(
  payload: CreateStudentPayload,
): Promise<AdminStudent> {
  return apiRequest<AdminStudent>('/admin/students', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminStudent(
  studentId: string,
  payload: UpdateStudentPayload,
): Promise<AdminStudent> {
  return apiRequest<AdminStudent>(
    `/admin/students/${encodeURIComponent(studentId)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  )
}

export async function deactivateAdminStudent(
  studentId: string,
): Promise<AdminStudent> {
  return apiRequest<AdminStudent>(
    `/admin/students/${encodeURIComponent(studentId)}/deactivate`,
    {
      method: 'POST',
    },
  )
}
