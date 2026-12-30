export type EventParticipationType = 'individual' | 'group'
export type EventStageType = 'onstage' | 'offstage'
export type EventSource = 'manual' | 'imported'

export interface AdminEvent {
  eventId: string
  name: string
  code?: string
  participationType: EventParticipationType
  stageType: EventStageType
  source: EventSource
  active: boolean
  description?: string
  publishedResultStatus?: string | null
  entriesCount?: number
  createdAt?: string
  updatedAt?: string
}

export interface AdminEventListParams {
  search?: string
  stageType?: EventStageType | ''
  participationType?: EventParticipationType | ''
  active?: 'true' | 'false' | ''
}

export interface CreateOnstageEventPayload {
  name: string
  code?: string
  participationType: EventParticipationType
  stageType: 'onstage'
  description?: string
}

export interface EntryMember {
  studentId: string
  fullName: string
  departmentId: string
  departmentName: string
  year: string
}

export interface AdminEventEntry {
  entryId: string
  eventId: string
  participationType: EventParticipationType
  departmentId: string
  departmentName: string
  members: EntryMember[]
  createdAt?: string
}

export interface CreateIndividualEntryPayload {
  studentId: string
}

export interface CreateGroupEntryPayload {
  departmentId: string
  memberStudentIds: string[]
}
