/**
 * Clearly labelled development-only admin UI fixtures.
 * Only used in DEV mode when signed into Dev Preview and VITE_API_BASE_URL is not set.
 */
import type { AdminDashboardSummary } from './dashboard/types'
import type { AdminDepartment } from './departments/types'
import type { AdminEvent, AdminEventEntry } from './events/types'
import type { ImportHistoryItem } from './imports/types'
import type {
  AdminStudent,
  AdminStudentDetail,
  PaginatedResponse,
} from './students/types'

export const devAdminDashboardSummary: AdminDashboardSummary = {
  totalActiveStudents: 3,
  totalActiveDepartments: 3,
  totalActiveEvents: 3,
  publishedResultsCount: 2,
  draftResultsRequiringReviewCount: 1,
  recentAnnouncements: [
    {
      announcementId: 'ann-1',
      title: 'Welcome to Gulrang 2026 (Sample)',
      publishedAt: '2026-01-14T08:30:00+05:30',
    },
  ],
  upcomingScheduleItems: [
    {
      scheduleId: 'sch-2',
      title: 'Oppana (Sample)',
      date: '2026-01-14',
      startTime: '14:00',
      venue: 'Main Auditorium',
      status: 'Ongoing',
    },
  ],
  recentActivity: [
    {
      id: 'act-1',
      action: 'DEV_PREVIEW',
      actor: 'Dev Preview Admin',
      timestamp: '2026-01-14T09:00:00+05:30',
      summary: 'Sample activity log entry (Dev Preview)',
    },
  ],
}

export const devAdminDepartments: AdminDepartment[] = [
  {
    departmentId: 'dept-eng',
    name: 'English (Sample)',
    code: 'ENG',
    active: true,
    displayOrder: 1,
  },
  {
    departmentId: 'dept-cs',
    name: 'Computer Science (Sample)',
    code: 'CS',
    active: true,
    displayOrder: 2,
  },
  {
    departmentId: 'dept-com',
    name: 'Commerce (Sample)',
    code: 'COM',
    active: true,
    displayOrder: 3,
  },
]

export const devAdminStudents: PaginatedResponse<AdminStudent> = {
  items: [
    {
      studentId: 'stu-101',
      fullName: 'Amina Rahman (Sample)',
      studentCode: 'ENG-301',
      departmentId: 'dept-eng',
      departmentName: 'English (Sample)',
      year: '3',
      gender: 'female',
      active: true,
    },
    {
      studentId: 'stu-102',
      fullName: 'Fathima Nisha (Sample)',
      studentCode: 'COM-204',
      departmentId: 'dept-com',
      departmentName: 'Commerce (Sample)',
      year: '2',
      gender: 'female',
      active: true,
    },
    {
      studentId: 'stu-103',
      fullName: 'Hiba Mariyam (Sample)',
      studentCode: 'CS-112',
      departmentId: 'dept-cs',
      departmentName: 'Computer Science (Sample)',
      year: '1',
      gender: 'female',
      active: true,
    },
  ],
  total: 3,
  page: 1,
  pageSize: 20,
  totalPages: 1,
}

export const devAdminStudentDetail: AdminStudentDetail = {
  ...devAdminStudents.items[0],
  createdAt: '2026-01-10T10:00:00+05:30',
  updatedAt: '2026-01-12T12:00:00+05:30',
  participations: [
    {
      entryId: 'ent-1',
      eventId: 'evt-mappilapattu',
      eventName: 'Mappilapattu (Sample)',
      participationType: 'individual',
      stageType: 'onstage',
    },
  ],
  achievements: [
    {
      eventId: 'evt-mappilapattu',
      eventName: 'Mappilapattu (Sample)',
      position: 1,
      pointsEarned: 10,
      status: 'published',
    },
  ],
}

export const devAdminEvents: AdminEvent[] = [
  {
    eventId: 'evt-mappilapattu',
    name: 'Mappilapattu (Sample)',
    code: 'ON-01',
    participationType: 'individual',
    stageType: 'onstage',
    source: 'manual',
    active: true,
    publishedResultStatus: 'published',
  },
  {
    eventId: 'evt-oppana',
    name: 'Oppana (Sample)',
    code: 'ON-02',
    participationType: 'group',
    stageType: 'onstage',
    source: 'manual',
    active: true,
    publishedResultStatus: 'published',
  },
  {
    eventId: 'evt-watercolour',
    name: 'Watercolour Painting (Sample)',
    code: 'OFF-01',
    participationType: 'individual',
    stageType: 'offstage',
    source: 'imported',
    active: true,
    publishedResultStatus: null,
  },
]

export const devAdminEventEntries: AdminEventEntry[] = [
  {
    entryId: 'ent-1',
    eventId: 'evt-mappilapattu',
    participationType: 'individual',
    departmentId: 'dept-eng',
    departmentName: 'English (Sample)',
    members: [
      {
        studentId: 'stu-101',
        fullName: 'Amina Rahman (Sample)',
        departmentId: 'dept-eng',
        departmentName: 'English (Sample)',
        year: '3',
      },
    ],
  },
]

export const devAdminImportHistory: ImportHistoryItem[] = [
  {
    importId: 'imp-1',
    kind: 'events',
    fileName: 'offstage-events-sample.json',
    status: 'completed',
    createdCount: 1,
    updatedCount: 0,
    skippedCount: 0,
    createdAt: '2026-01-12T09:30:00+05:30',
  },
]
