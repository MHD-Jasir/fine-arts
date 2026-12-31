import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminImportHistory } from '../dev-fixtures'
import type {
  ImportCommitResult,
  ImportHistoryItem,
  ImportKind,
  ImportValidationReport,
} from './types'

export const adminImportKeys = {
  history: ['admin', 'imports', 'history'] as const,
}

export async function fetchImportHistory(): Promise<ImportHistoryItem[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminImportHistory
  }
  return apiRequest<ImportHistoryItem[]>('/admin/imports')
}

export async function validateJsonImport(
  file: File,
  kind: ImportKind = 'events',
): Promise<ImportValidationReport> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('kind', kind)

  return apiRequest<ImportValidationReport>('/admin/imports/validate', {
    method: 'POST',
    body: formData,
  })
}

export async function confirmJsonImport(
  validationId: string,
): Promise<ImportCommitResult> {
  return apiRequest<ImportCommitResult>('/admin/imports/confirm', {
    method: 'POST',
    body: { validationId },
  })
}
