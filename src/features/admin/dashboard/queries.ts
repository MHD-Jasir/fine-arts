import { useQuery } from '@tanstack/react-query'
import { adminDashboardKeys, fetchAdminDashboardSummary } from './api'

export function useAdminDashboardSummary() {
  return useQuery({
    queryKey: adminDashboardKeys.summary,
    queryFn: fetchAdminDashboardSummary,
  })
}
