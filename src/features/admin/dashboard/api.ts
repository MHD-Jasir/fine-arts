import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminDashboardSummary } from '../dev-fixtures'
import type { AdminDashboardSummary } from './types'

export const adminDashboardKeys = {
  summary: ['admin', 'dashboard', 'summary'] as const,
}

export async function fetchAdminDashboardSummary(): Promise<AdminDashboardSummary> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminDashboardSummary
  }
  return apiRequest<AdminDashboardSummary>('/admin/dashboard/summary')
}
