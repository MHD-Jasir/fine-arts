import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { loadDevStore, makeDevId, updateDevStore } from '../dev-store'
import type {
  AdminEvent,
  AdminEventEntry,
  AdminEventListParams,
  CreateGroupEntryPayload,
  CreateIndividualEntryPayload,
  CreateProgramPayload,
  UpdateProgramPayload,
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
    const store = loadDevStore()
    return store.events.filter((ev) => {
      if (params.search) {
        const q = params.search.toLowerCase()
        const matchName = ev.name.toLowerCase().includes(q)
        const matchCode = (ev.code ?? '').toLowerCase().includes(q)
        if (!matchName && !matchCode) return false
      }
      if (params.stageType && ev.stageType !== params.stageType) return false
      if (
        params.participationType &&
        ev.participationType !== params.participationType
      ) {
        return false
      }
      if (params.active === 'true' && !ev.active) return false
      if (params.active === 'false' && ev.active) return false
      return true
    })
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
    const store = loadDevStore()
    const found = store.events.find((e) => e.eventId === eventId)
    if (!found) throw new Error('Program not found.')
    return found
  }
  return apiRequest<AdminEvent>(`/admin/events/${encodeURIComponent(eventId)}`)
}

export async function createProgram(
  payload: CreateProgramPayload,
): Promise<AdminEvent> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const created: AdminEvent = {
      eventId: makeDevId('evt'),
      name: payload.name,
      code: payload.code,
      participationType: payload.participationType,
      stageType: payload.stageType,
      source: 'manual',
      active: true,
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      venue: payload.venue,
      description: payload.description,
      instructions: payload.instructions,
      publishedResultStatus: null,
      entriesCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    updateDevStore((prev) => ({
      ...prev,
      events: [created, ...prev.events],
      schedule:
        payload.date || payload.venue
          ? [
              ...prev.schedule,
              {
                scheduleId: makeDevId('sch'),
                eventId: created.eventId,
                eventName: created.name,
                title: created.name,
                date: payload.date ?? '',
                startTime: payload.startTime ?? '',
                endTime: payload.endTime ?? '',
                venue: payload.venue ?? 'TBA',
                status: 'Scheduled',
                updatedAt: new Date().toISOString(),
              },
            ]
          : prev.schedule,
    }))
    return created
  }
  return apiRequest<AdminEvent>('/admin/events', {
    method: 'POST',
    body: payload,
  })
}

export const createOnstageEvent = createProgram

export async function updateAdminEvent(
  eventId: string,
  payload: UpdateProgramPayload,
): Promise<AdminEvent> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminEvent | undefined
    updateDevStore((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.eventId !== eventId) return ev
        updated = {
          ...ev,
          ...payload,
          updatedAt: new Date().toISOString(),
        }
        return updated
      }),
    }))
    if (!updated) throw new Error('Program not found.')
    return updated
  }
  return apiRequest<AdminEvent>(
    `/admin/events/${encodeURIComponent(eventId)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  )
}

export async function setAdminEventStatus(
  eventId: string,
  active: boolean,
): Promise<AdminEvent> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminEvent | undefined
    updateDevStore((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.eventId !== eventId) return ev
        updated = { ...ev, active, updatedAt: new Date().toISOString() }
        return updated
      }),
    }))
    if (!updated) throw new Error('Program not found.')
    return updated
  }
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
    return loadDevStore().entries.filter((e) => e.eventId === eventId)
  }
  return apiRequest<AdminEventEntry[]>(
    `/admin/events/${encodeURIComponent(eventId)}/entries`,
  )
}

export async function createIndividualEntry(
  eventId: string,
  payload: CreateIndividualEntryPayload,
): Promise<AdminEventEntry> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const student = store.students.find((s) => s.studentId === payload.studentId)
    if (!student) throw new Error('Student record not found.')
    if (
      store.entries.some(
        (e) =>
          e.eventId === eventId &&
          e.members.some((m) => m.studentId === payload.studentId),
      )
    ) {
      throw new Error('This student is already entered in this program.')
    }
    const created: AdminEventEntry = {
      entryId: makeDevId('ent'),
      eventId,
      participationType: 'individual',
      departmentId: student.departmentId,
      departmentName: student.departmentName,
      members: [
        {
          studentId: student.studentId,
          fullName: student.fullName,
          departmentId: student.departmentId,
          departmentName: student.departmentName,
          year: student.year,
        },
      ],
      createdAt: new Date().toISOString(),
    }
    updateDevStore((prev) => ({
      ...prev,
      entries: [...prev.entries, created],
    }))
    return created
  }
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
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    if (payload.memberStudentIds.length < 2) {
      throw new Error('A group team must have at least 2 members.')
    }
    const dept = store.departments.find(
      (d) => d.departmentId === payload.departmentId,
    )
    if (!dept) throw new Error('Department not found.')
    const members = payload.memberStudentIds.map((id) => {
      const s = store.students.find((st) => st.studentId === id)
      if (!s) throw new Error('One or more selected students were not found.')
      if (s.departmentId !== payload.departmentId) {
        throw new Error('All team members must belong to the same department.')
      }
      return {
        studentId: s.studentId,
        fullName: s.fullName,
        departmentId: s.departmentId,
        departmentName: s.departmentName,
        year: s.year,
      }
    })
    const created: AdminEventEntry = {
      entryId: makeDevId('ent'),
      eventId,
      participationType: 'group',
      departmentId: dept.departmentId,
      departmentName: dept.name,
      teamName: payload.teamName,
      members,
      createdAt: new Date().toISOString(),
    }
    updateDevStore((prev) => ({
      ...prev,
      entries: [...prev.entries, created],
    }))
    return created
  }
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
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    updateDevStore((prev) => ({
      ...prev,
      entries: prev.entries.filter(
        (e) => !(e.eventId === eventId && e.entryId === entryId),
      ),
    }))
    return
  }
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
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminEventEntry | undefined
    updateDevStore((prev) => ({
      ...prev,
      entries: prev.entries.map((e) => {
        if (e.eventId !== eventId || e.entryId !== entryId) return e
        updated = {
          ...e,
          members: e.members.filter((m) => m.studentId !== studentId),
        }
        return updated
      }),
    }))
    if (!updated) throw new Error('Group entry not found.')
    return updated
  }
  return apiRequest<AdminEventEntry>(
    `/admin/events/${encodeURIComponent(eventId)}/entries/${encodeURIComponent(entryId)}/members/${encodeURIComponent(studentId)}`,
    {
      method: 'DELETE',
    },
  )
}
