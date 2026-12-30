export type ImportKind = 'events' | 'schedule'

export interface ImportRowError {
  rowNumber: number
  field?: string
  message: string
  context?: string
}

export interface ImportValidationReport {
  validationId: string
  fileName: string
  summary: {
    newCount: number
    updatedCount: number
    skippedCount: number
    invalidCount: number
  }
  errors: ImportRowError[]
}

export interface ImportCommitResult {
  importId: string
  status: string
  createdCount: number
  updatedCount: number
  skippedCount: number
  completedAt: string
}

export interface ImportHistoryItem {
  importId: string
  kind: ImportKind
  fileName: string
  status: string
  createdCount: number
  updatedCount: number
  skippedCount: number
  importedBy?: string
  createdAt: string
}
