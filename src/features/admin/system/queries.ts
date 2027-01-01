import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { EditionSettingsState } from '../dev-store'
import {
  adminSystemKeys,
  fetchAdminAuditLogs,
  fetchAdminSystemSettings,
  updateAdminEditionSettings,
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

export function useUpdateEditionSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: Partial<EditionSettingsState>) =>
      updateAdminEditionSettings(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminSystemKeys.settings })
    },
  })
}
