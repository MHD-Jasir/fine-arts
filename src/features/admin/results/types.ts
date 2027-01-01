export type ResultRevisionStatus =
  | 'Draft'
  | 'Published'
  | 'Recalled'
  | 'Superseded'

export type RecallReason =
  | 'Incorrect winner information'
  | 'Incorrect position/ranking'
  | 'Incorrect student or group members'
  | 'Incorrect department information'
  | 'Incorrect points calculation'
  | 'Other'

export const RECALL_REASONS: readonly RecallReason[] = [
  'Incorrect winner information',
  'Incorrect position/ranking',
  'Incorrect student or group members',
  'Incorrect department information',
  'Incorrect points calculation',
  'Other',
] as const

export interface ResultWinnerItem {
  winnerId: string
  entryId: string
  position: 1 | 2 | 3
  departmentId: string
  departmentName: string
  participationType: 'individual' | 'group'
  members: {
    studentId: string
    fullName: string
    year?: string
  }[]
  status?: 'active' | 'recalled'
  canRestore?: boolean
}

export interface ScorePreviewRow {
  winnerId: string
  position: 1 | 2 | 3
  label: string
  departmentName: string
  individualPointsPerMember: number
  departmentPoints: number
  aggregatePoints: number
}

export interface ResultValidationPreview {
  valid: boolean
  warnings: string[]
  errors: string[]
  scoreRows: ScorePreviewRow[]
  totalPointsDistributed: number
}

export interface AdminResultRevision {
  revisionId: string
  eventId: string
  eventName: string
  participationType: 'individual' | 'group'
  stageType: 'onstage' | 'offstage'
  revisionNumber: number
  status: ResultRevisionStatus
  winners: ResultWinnerItem[]
  notAwardedPositions?: (1 | 2 | 3)[]
  withdrawnFromPublic?: boolean
  createdBy?: string
  publishedAt?: string | null
  updatedAt?: string
  canRestoreRevision?: boolean
}

export interface ResultHistoryEntry {
  historyId: string
  revisionId: string
  revisionNumber: number
  action: string
  affectedScope: 'whole_result' | 'single_winner' | 'revision'
  affectedWinnerLabel?: string
  reason?: string
  justification?: string
  actor: string
  timestamp: string
}

export interface SaveResultDraftPayload {
  winners: {
    entryId: string
    position: 1 | 2 | 3
  }[]
  notAwardedPositions?: (1 | 2 | 3)[]
}

export interface RecallResultPayload {
  reason: RecallReason
  justification: string
}
