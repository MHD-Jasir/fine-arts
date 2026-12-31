export interface AuditLogItem {
  logId: string
  action: string
  entityType: string
  entityId?: string
  actorEmail: string
  actorRole: string
  summary: string
  createdAt: string
}

export interface AuditLogParams {
  search?: string
  action?: string
  page?: number
  pageSize?: number
}

export interface AdminSystemSettings {
  editionId: string
  editionName: string
  editionYear: string
  institutionName: string
  publicResultsEnabled: boolean
  realtimeEnabled: boolean
}
