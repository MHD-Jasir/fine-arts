import { brandingConfig } from '../../config/branding'
import type { AdminAnnouncement } from './announcements/types'
import type { DepartmentPenalty } from './penalties/types'
import type {
  AdminResultRevision,
  ResultHistoryEntry,
} from './results/types'
import type { AdminScheduleItem } from './schedule/types'
import type { PaginatedResponse } from './students/types'
import type { AdminSystemSettings, AuditLogItem } from './system/types'
import type { ResultTemplate } from './templates/types'

export const devAdminResultRevision: AdminResultRevision = {
  revisionId: 'rev-1',
  eventId: 'evt-mappilapattu',
  eventName: 'Mappilapattu (Sample)',
  participationType: 'individual',
  stageType: 'onstage',
  revisionNumber: 1,
  status: 'Published',
  createdBy: 'Dev Preview Admin',
  publishedAt: '2026-01-14T11:30:00+05:30',
  updatedAt: '2026-01-14T11:30:00+05:30',
  winners: [
    {
      winnerId: 'win-1',
      entryId: 'ent-1',
      position: 1,
      departmentId: 'dept-eng',
      departmentName: 'English (Sample)',
      participationType: 'individual',
      members: [
        {
          studentId: 'stu-101',
          fullName: 'Amina Rahman (Sample)',
          year: '3',
        },
      ],
      status: 'active',
    },
  ],
}

export const devAdminResultRevisions: AdminResultRevision[] = [
  devAdminResultRevision,
]

export const devAdminResultHistory: ResultHistoryEntry[] = [
  {
    historyId: 'hist-1',
    revisionId: 'rev-1',
    revisionNumber: 1,
    action: 'PUBLISHED',
    affectedScope: 'whole_result',
    actor: 'Dev Preview Admin',
    timestamp: '2026-01-14T11:30:00+05:30',
  },
]

export const devAdminPenalties: DepartmentPenalty[] = [
  {
    penaltyId: 'pen-1',
    departmentId: 'dept-cs',
    departmentName: 'Computer Science (Sample)',
    deductionAmount: 2,
    remarks: 'Sample stage reporting delay penalty (Dev Preview)',
    adminName: 'Dev Preview Admin',
    createdAt: '2026-01-14T12:00:00+05:30',
    reversed: false,
  },
]

export const devAdminSchedule: AdminScheduleItem[] = [
  {
    scheduleId: 'sch-1',
    eventId: 'evt-mappilapattu',
    eventName: 'Mappilapattu (Sample)',
    title: 'Mappilapattu (Sample)',
    date: '2026-01-14',
    startTime: '09:30',
    endTime: '11:00',
    venue: 'Main Auditorium',
    status: 'Completed',
    updatedAt: '2026-01-14T11:15:00+05:30',
  },
  {
    scheduleId: 'sch-2',
    eventId: 'evt-oppana',
    eventName: 'Oppana (Sample)',
    title: 'Oppana (Sample)',
    date: '2026-01-14',
    startTime: '14:00',
    endTime: '16:00',
    venue: 'Main Auditorium',
    status: 'Ongoing',
    updatedAt: '2026-01-14T14:05:00+05:30',
  },
]

export const devAdminAnnouncements: AdminAnnouncement[] = [
  {
    announcementId: 'ann-1',
    title: 'Welcome to Gulrang 2026 (Sample)',
    body: 'Sample published announcement for Dev Preview.',
    type: 'general',
    priority: 'high',
    status: 'Published',
    relatedEventId: 'evt-oppana',
    relatedEventName: 'Oppana (Sample)',
    publishedAt: '2026-01-14T08:30:00+05:30',
  },
]

export const devAdminTemplates: ResultTemplate[] = [
  {
    templateId: 'tpl-1',
    name: 'Default Gulrang Poster (Sample)',
    imageUrl: '',
    width: 1080,
    height: 1350,
    active: true,
    updatedAt: '2026-01-12T10:00:00+05:30',
    layout: {
      fields: [
        {
          key: 'eventTitle',
          label: 'Event Title',
          enabled: true,
          x: 540,
          y: 360,
          maxWidth: 880,
          fontFamily: 'Fraunces, serif',
          fontSize: 54,
          fontWeight: '700',
          align: 'center',
          lineHeight: 1.2,
          color: '#1a1440',
        },
        {
          key: 'positionLabels',
          label: 'Position Labels',
          enabled: true,
          x: 120,
          y: 520,
          maxWidth: 840,
          fontFamily: 'Outfit, sans-serif',
          fontSize: 30,
          fontWeight: '700',
          align: 'left',
          lineHeight: 1.35,
          color: '#d83a48',
        },
        {
          key: 'winnerNames',
          label: 'Winner / Group Names',
          enabled: true,
          x: 120,
          y: 575,
          maxWidth: 840,
          fontFamily: 'Outfit, sans-serif',
          fontSize: 28,
          fontWeight: '600',
          align: 'left',
          lineHeight: 1.4,
          color: '#1a1440',
        },
        {
          key: 'festivalDate',
          label: 'Festival Date',
          enabled: true,
          x: 540,
          y: 1240,
          maxWidth: 700,
          fontFamily: 'Outfit, sans-serif',
          fontSize: 24,
          fontWeight: '400',
          align: 'center',
          lineHeight: 1.2,
          color: '#4d4568',
        },
      ],
    },
  },
]

export const devAdminAuditLogs: PaginatedResponse<AuditLogItem> = {
  items: [
    {
      logId: 'log-1',
      action: 'RESULT_PUBLISHED',
      entityType: 'result_revision',
      entityId: 'rev-1',
      actorEmail: 'dev@mamocollege.local',
      actorRole: 'admin',
      summary: 'Published sample result for Mappilapattu (Dev Preview)',
      createdAt: '2026-01-14T11:30:00+05:30',
    },
  ],
  total: 1,
  page: 1,
  pageSize: 20,
  totalPages: 1,
}

export const devAdminSettings: AdminSystemSettings = {
  editionId: brandingConfig.edition.id,
  editionName: brandingConfig.edition.name,
  editionYear: brandingConfig.edition.year,
  institutionName: brandingConfig.institution.name,
  publicResultsEnabled: true,
  realtimeEnabled: false,
}
