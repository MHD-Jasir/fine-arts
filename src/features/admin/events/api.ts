import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminEventEntries, devAdminEvents } from '../dev-fixtures'
import type {
  AdminEvent,
  AdminEventEntry,
  AdminEventListParams,
  CreateGroupEntryPayload,
  CreateIndividualEntryPayload,
  CreateOnstageEventPayload,
} from './types'

export const adminEventKeys = {
  all: ['admin', 'events'] as const,
  list: (params: AdminEventListParams) => ['admin', 'events', 'list', params] as const,
  detail: (eventId: string) => ['admin', 'events', 'detail', eventId] as const,
  entries: (eventId: string) => ['admin', 'events', 'entries', eventId] as const,
}

export async function fetchAdminEvents(
  params: AdminEventListParams = {},
): Promise<AdminEvent[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminEvents
  }
  return apiRequest<AdminEvent[]>('/admin/events', {
    params: {
      search: params.search,
      stageType: params.stageType,
      participationType: params.participationType,
      active: params.active,
    },
  })
}

export async function fetchAdminEventDetail(
  eventId: string,
): Promise<AdminEvent> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return (
      devAdminEvents.find((e) => e.eventId === eventId) ?? devAdminEvents[0]
    )
  }
  return apiRequest<AdminEvent>(`/admin/events/${encodeURIComponent(eventId)}`)
}

export async function createOnstageEvent(
  payload: CreateOnstageEventPayload,
): Promise<AdminEvent> {
  return apiRequest<AdminEvent>('/admin/events', {
    method: 'POST',
    body: payload,
  })
}

export async function setAdminEventStatus(
  eventId: string,
  active: boolean,
): Promise<AdminEvent> {
  return apiRequest<AdminEvent>(
    `/admin/events/${encodeURIComponent(eventId)}/status`,
    {
      method: 'PATCH',
      body: { active },
    },
  )
}

export async function fetchEventEntries(
  eventId: string,
): Promise<AdminEventEntry[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminEventEntries.filter((e) => e.eventId === eventId)
  }
  return apiRequest<AdminEventEntry[]>(
    `/admin/events/${encodeURIComponent(eventId)}/entries`,
  )
}

export async function createIndividualEntry(
  eventId: string,
  payload: CreateIndividualEntryPayload,
): Promise<AdminEventEntry> {
  return apiRequest<AdminEventEntry>(
    `/admin/events/${encodeURIComponent(eventId)}/entries/individual`,
    {
      method: 'POST',
      body: payload,
    },
  )
}

export async function createGroupEntry(
  eventId: string,
  payload: CreateGroupEntryPayload,
): Promise<AdminEventEntry> {
  return apiRequest<AdminEventEntry>(
    `/admin/events/${encodeURIComponent(eventId)}/entries/group`,
    {
      method: 'POST',
      body: payload,
    },
  )
}

export async function removeEventEntry(
  eventId: string,
  entryId: string,
): Promise<void> {
  return apiRequest<void>(
    `/admin/events/${encodeURIComponent(eventId)}/entries/${encodeURIComponent(entryId)}`,
    {
      method: 'DELETE',
    },
  )
}

export async function removeGroupEntryMember(
  eventId: string,
  entryId: string,
  studentId: string,
): Promise<AdminEventEntry> {
  return apiRequest<AdminEventEntry>(
    `/admin/events/${encodeURIComponent(eventId)}/entries/${encodeURIComponent(entryId)}/members/${encodeURIComponent(studentId)}`,
    {
      method: 'DELETE',
    },
  )
}
