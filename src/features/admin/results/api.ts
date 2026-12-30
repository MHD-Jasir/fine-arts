import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import {
  devAdminResultHistory,
  devAdminResultRevision,
  devAdminResultRevisions,
} from '../dev-fixtures-v3'
import type {
  AdminResultRevision,
  RecallResultPayload,
  ResultHistoryEntry,
  ResultValidationPreview,
  SaveResultDraftPayload,
} from './types'

export const adminResultKeys = {
  byEvent: (eventId: string) => ['admin', 'events', eventId, 'results'] as const,
  revision: (revisionId: string) => ['admin', 'results', revisionId] as const,
  history: (revisionId: string) =>
    ['admin', 'results', revisionId, 'history'] as const,
}

export async function fetchEventResultRevisions(
  eventId: string,
): Promise<AdminResultRevision[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminResultRevisions.filter((r) => r.eventId === eventId)
  }
  return apiRequest<AdminResultRevision[]>(
    `/admin/events/${encodeURIComponent(eventId)}/results`,
  )
}

export async function createResultDraft(
  eventId: string,
): Promise<AdminResultRevision> {
  return apiRequest<AdminResultRevision>(
    `/admin/events/${encodeURIComponent(eventId)}/results/draft`,
    { method: 'POST' },
  )
}

export async function createCorrectionRevision(
  revisionId: string,
): Promise<AdminResultRevision> {
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/correction`,
    { method: 'POST' },
  )
}

export async function fetchResultRevision(
  revisionId: string,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return { ...devAdminResultRevision, revisionId }
  }
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}`,
  )
}

export async function saveResultDraft(
  revisionId: string,
  payload: SaveResultDraftPayload,
): Promise<AdminResultRevision> {
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}`,
    {
      method: 'PUT',
      body: payload,
    },
  )
}

export async function validateResultRevision(
  revisionId: string,
): Promise<ResultValidationPreview> {
  return apiRequest<ResultValidationPreview>(
    `/admin/results/${encodeURIComponent(revisionId)}/validate`,
    { method: 'POST' },
  )
}

export async function publishResultRevision(
  revisionId: string,
): Promise<AdminResultRevision> {
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/publish`,
    { method: 'POST' },
  )
}

export async function recallWholeResult(
  revisionId: string,
  payload: RecallResultPayload,
): Promise<AdminResultRevision> {
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/recall`,
    {
      method: 'POST',
      body: payload,
    },
  )
}

export async function recallSingleWinner(
  revisionId: string,
  winnerId: string,
  payload: RecallResultPayload,
): Promise<AdminResultRevision> {
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/winners/${encodeURIComponent(winnerId)}/recall`,
    {
      method: 'POST',
      body: payload,
    },
  )
}

export async function restoreRecalledWinner(
  revisionId: string,
  winnerId: string,
): Promise<AdminResultRevision> {
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/winners/${encodeURIComponent(winnerId)}/restore`,
    { method: 'POST' },
  )
}

export async function fetchResultHistory(
  revisionId: string,
): Promise<ResultHistoryEntry[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminResultHistory
  }
  return apiRequest<ResultHistoryEntry[]>(
    `/admin/results/${encodeURIComponent(revisionId)}/history`,
  )
}
