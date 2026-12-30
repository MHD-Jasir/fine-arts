import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminSchedule } from '../dev-fixtures-v3'
import type { AdminScheduleItem, ScheduleItemPayload } from './types'

export const adminScheduleKeys = {
  all: ['admin', 'schedule'] as const,
}

export async function fetchAdminSchedule(): Promise<AdminScheduleItem[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminSchedule
  }
  return apiRequest<AdminScheduleItem[]>('/admin/schedule')
}

export async function createAdminScheduleItem(
  payload: ScheduleItemPayload,
): Promise<AdminScheduleItem> {
  return apiRequest<AdminScheduleItem>('/admin/schedule', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminScheduleItem(
  scheduleId: string,
  payload: ScheduleItemPayload,
): Promise<AdminScheduleItem> {
  return apiRequest<AdminScheduleItem>(
    `/admin/schedule/${encodeURIComponent(scheduleId)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  )
}
