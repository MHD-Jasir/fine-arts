import { useQuery } from '@tanstack/react-query'
import {
  adminSystemKeys,
  fetchAdminAuditLogs,
  fetchAdminSystemSettings,
} from './api'
import type { AuditLogParams } from './types'

export function useAdminAuditLogs(params: AuditLogParams = {}) {
  return useQuery({
    queryKey: adminSystemKeys.auditLogs(params),
    queryFn: () => fetchAdminAuditLogs(params),
  })
}

export function useAdminSystemSettings() {
  return useQuery({
    queryKey: adminSystemKeys.settings,
    queryFn: fetchAdminSystemSettings,
  })
}
