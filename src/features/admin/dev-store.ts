import { brandingConfig } from '../../config/branding'
import type { AdminAnnouncement } from './announcements/types'
import type { AdminDepartment } from './departments/types'
import {
  devAdminDepartments,
  devAdminEventEntries,
  devAdminEvents,
  devAdminStudents,
} from './dev-fixtures'
import {
  devAdminAnnouncements,
  devAdminPenalties,
  devAdminResultHistory,
  devAdminResultRevisions,
  devAdminSchedule,
  devAdminTemplates,
} from './dev-fixtures-v3'
import type { AdminEvent, AdminEventEntry } from './events/types'
import type { DepartmentPenalty } from './penalties/types'
import type { AdminResultRevision, ResultHistoryEntry } from './results/types'
import type { AdminScheduleItem } from './schedule/types'
import type { AdminStudent } from './students/types'
import type { AdminSystemSettings } from './system/types'
import type { ResultTemplate } from './templates/types'

export interface ScoringRulesConfig {
  individualFirst: number
  individualSecond: number
  individualThird: number
  groupMemberFirst: number
  groupMemberSecond: number
  groupMemberThird: number
  groupTeamFirst: number
  groupTeamSecond: number
  groupTeamThird: number
}

export interface EditionSettingsState extends AdminSystemSettings {
  startDate: string
  endDate: string
  editionStatus: 'Draft' | 'Active' | 'Completed'
  scoringRules: ScoringRulesConfig
}

export interface DevTeamRecord {
  teamId: string
  teamName: string
  eventId: string
  eventName: string
  departmentId: string
  departmentName: string
  members: {
    studentId: string
    fullName: string
    year: string
  }[]
  createdAt: string
}

export interface SubAdminRecord {
  subAdminId: string
  fullName: string
  email: string
  password?: string
  active: boolean
  createdAt: string
}

export interface DevStoreState {
  edition: EditionSettingsState
  departments: AdminDepartment[]
  students: AdminStudent[]
  events: AdminEvent[]
  entries: AdminEventEntry[]
  teams: DevTeamRecord[]
  revisions: AdminResultRevision[]
  resultHistory: ResultHistoryEntry[]
  penalties: DepartmentPenalty[]
  schedule: AdminScheduleItem[]
  announcements: AdminAnnouncement[]
  templates: ResultTemplate[]
  subAdmins: SubAdminRecord[]
}

const STORAGE_KEY = 'gulrang_dev_store_v1'

export const DEFAULT_SCORING_RULES: ScoringRulesConfig = {
  individualFirst: 5,
  individualSecond: 3,
  individualThird: 1,
  groupMemberFirst: 5,
  groupMemberSecond: 3,
  groupMemberThird: 1,
  groupTeamFirst: 10,
  groupTeamSecond: 6,
  groupTeamThird: 2,
}

function createInitialState(): DevStoreState {
  return {
    edition: {
      editionId: brandingConfig.edition.id,
      editionName: brandingConfig.edition.name,
      editionYear: brandingConfig.edition.year,
      institutionName: brandingConfig.institution.name,
      publicResultsEnabled: true,
      realtimeEnabled: true,
      startDate: '2026-01-14',
      endDate: '2026-01-16',
      editionStatus: 'Active',
      scoringRules: { ...DEFAULT_SCORING_RULES },
    },
    departments: [...devAdminDepartments],
    students: [...devAdminStudents.items],
    events: [...devAdminEvents],
    entries: [...devAdminEventEntries],
    teams: [
      {
        teamId: 'team-oppana-eng',
        teamName: 'English Oppana Squad (Sample)',
        eventId: 'evt-oppana',
        eventName: 'Oppana (Sample)',
        departmentId: 'dept-eng',
        departmentName: 'English (Sample)',
        members: [
          { studentId: 'stu-101', fullName: 'Amina Rahman (Sample)', year: '3' },
          { studentId: 'stu-102', fullName: 'Fathima Nisha (Sample)', year: '2' },
        ],
        createdAt: '2026-01-12T10:00:00+05:30',
      },
    ],
    revisions: [...devAdminResultRevisions],
    resultHistory: [...devAdminResultHistory],
    penalties: [...devAdminPenalties],
    schedule: [...devAdminSchedule],
    announcements: [...devAdminAnnouncements],
    templates: [...devAdminTemplates],
    subAdmins: [],
  }
}

export function loadDevStore(): DevStoreState {
  if (typeof window === 'undefined') return createInitialState()
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const initial = createInitialState()
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
      return initial
    }
    return JSON.parse(raw) as DevStoreState
  } catch {
    return createInitialState()
  }
}

export function saveDevStore(state: DevStoreState): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage quota errors in dev preview
  }
}

export function updateDevStore(
  updater: (prev: DevStoreState) => DevStoreState,
): DevStoreState {
  const next = updater(loadDevStore())
  saveDevStore(next)
  return next
}

export function makeDevId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}
