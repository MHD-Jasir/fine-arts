import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminAuditLogs } from '../dev-fixtures-v3'
import {
  loadDevStore,
  updateDevStore,
  type EditionSettingsState,
} from '../dev-store'
import type { PaginatedResponse } from '../students/types'
import type { AuditLogItem, AuditLogParams } from './types'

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

export async function fetchAdminSystemSettings(): Promise<EditionSettingsState> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return loadDevStore().edition
  }
  return apiRequest<EditionSettingsState>('/admin/settings')
}

export async function updateAdminEditionSettings(
  payload: Partial<EditionSettingsState>,
): Promise<EditionSettingsState> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const next = updateDevStore((prev) => ({
      ...prev,
      edition: {
        ...prev.edition,
        ...payload,
        scoringRules: payload.scoringRules
          ? { ...prev.edition.scoringRules, ...payload.scoringRules }
          : prev.edition.scoringRules,
      },
    }))
    return next.edition
  }
  return apiRequest<EditionSettingsState>('/admin/settings', {
    method: 'PATCH',
    body: payload,
  })
}
