import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { loadDevStore, makeDevId, updateDevStore } from '../dev-store'
import type { ScheduleItemStatus } from '../../public/schedule/types'
import type { AdminScheduleItem, ScheduleItemPayload } from './types'

export const adminScheduleKeys = {
  all: ['admin', 'schedule'] as const,
}

export async function fetchAdminSchedule(): Promise<AdminScheduleItem[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return loadDevStore().schedule
  }
  return apiRequest<AdminScheduleItem[]>('/admin/schedule')
}

export async function createAdminScheduleItem(
  payload: ScheduleItemPayload,
): Promise<AdminScheduleItem> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const ev = payload.eventId
      ? store.events.find((e) => e.eventId === payload.eventId)
      : undefined
    const created: AdminScheduleItem = {
      scheduleId: makeDevId('sch'),
      eventId: payload.eventId,
      eventName: ev?.name,
      title: payload.title,
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      venue: payload.venue,
      status: payload.status,
      adminNote: payload.adminNote,
      updatedAt: new Date().toISOString(),
    }
    updateDevStore((prev) => ({
      ...prev,
      schedule: [...prev.schedule, created],
    }))
    return created
  }
  return apiRequest<AdminScheduleItem>('/admin/schedule', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminScheduleItem(
  scheduleId: string,
  payload: ScheduleItemPayload,
): Promise<AdminScheduleItem> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminScheduleItem | undefined
    updateDevStore((prev) => ({
      ...prev,
      schedule: prev.schedule.map((item) => {
        if (item.scheduleId !== scheduleId) return item
        updated = {
          ...item,
          ...payload,
          updatedAt: new Date().toISOString(),
        }
        return updated
      }),
    }))
    if (!updated) throw new Error('Schedule item not found.')
    return updated
  }
  return apiRequest<AdminScheduleItem>(
    `/admin/schedule/${encodeURIComponent(scheduleId)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  )
}

export async function updateAdminScheduleStatus(
  scheduleId: string,
  status: ScheduleItemStatus,
): Promise<AdminScheduleItem> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminScheduleItem | undefined
    updateDevStore((prev) => ({
      ...prev,
      schedule: prev.schedule.map((item) => {
        if (item.scheduleId !== scheduleId) return item
        updated = {
          ...item,
          status,
          updatedAt: new Date().toISOString(),
        }
        return updated
      }),
    }))
    if (!updated) throw new Error('Schedule item not found.')
    return updated
  }
  return apiRequest<AdminScheduleItem>(
    `/admin/schedule/${encodeURIComponent(scheduleId)}/status`,
    {
      method: 'PATCH',
      body: { status },
    },
  )
}
