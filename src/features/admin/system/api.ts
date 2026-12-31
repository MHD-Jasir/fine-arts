import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminAuditLogs, devAdminSettings } from '../dev-fixtures-v3'
import type { PaginatedResponse } from '../students/types'
import type {
  AdminSystemSettings,
  AuditLogItem,
  AuditLogParams,
} from './types'

export const adminSystemKeys = {
  auditLogs: (params: AuditLogParams) =>
    ['admin', 'audit-logs', params] as const,
  settings: ['admin', 'settings'] as const,
}

export async function fetchAdminAuditLogs(
  params: AuditLogParams = {},
): Promise<PaginatedResponse<AuditLogItem>> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminAuditLogs
  }
  return apiRequest<PaginatedResponse<AuditLogItem>>('/admin/audit-logs', {
    params: {
      search: params.search,
      action: params.action,
      page: params.page,
      pageSize: params.pageSize,
    },
  })
}

export async function fetchAdminSystemSettings(): Promise<AdminSystemSettings> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminSettings
  }
  return apiRequest<AdminSystemSettings>('/admin/settings')
}
