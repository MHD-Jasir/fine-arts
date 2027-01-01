import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import {
  DEFAULT_SCORING_RULES,
  loadDevStore,
  makeDevId,
  updateDevStore,
} from '../dev-store'
import type {
  AdminResultRevision,
  RecallResultPayload,
  ResultHistoryEntry,
  ResultValidationPreview,
  SaveResultDraftPayload,
} from './types'

export const adminResultKeys = {
  all: ['admin', 'results'] as const,
  byEvent: (eventId: string) => ['admin', 'events', eventId, 'results'] as const,
  revision: (revisionId: string) => ['admin', 'results', revisionId] as const,
  history: (revisionId: string) =>
    ['admin', 'results', revisionId, 'history'] as const,
}

export async function fetchAllAdminRevisions(): Promise<AdminResultRevision[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return loadDevStore().revisions
  }
  return apiRequest<AdminResultRevision[]>('/admin/results')
}

export async function fetchEventResultRevisions(
  eventId: string,
): Promise<AdminResultRevision[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return loadDevStore().revisions.filter((r) => r.eventId === eventId)
  }
  return apiRequest<AdminResultRevision[]>(
    `/admin/events/${encodeURIComponent(eventId)}/results`,
  )
}

export async function createResultDraft(
  eventId: string,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const event = store.events.find((e) => e.eventId === eventId)
    if (!event) throw new Error('Program not found.')
    const existing = store.revisions.filter((r) => r.eventId === eventId)
    const maxRev = existing.reduce((m, r) => Math.max(m, r.revisionNumber), 0)
    const created: AdminResultRevision = {
      revisionId: makeDevId('rev'),
      eventId: event.eventId,
      eventName: event.name,
      participationType: event.participationType,
      stageType: event.stageType,
      revisionNumber: maxRev + 1,
      status: 'Draft',
      winners: [],
      notAwardedPositions: [],
      createdBy: 'Dev Preview Admin',
      updatedAt: new Date().toISOString(),
    }
    updateDevStore((prev) => ({
      ...prev,
      revisions: [created, ...prev.revisions],
      resultHistory: [
        {
          historyId: makeDevId('hist'),
          revisionId: created.revisionId,
          revisionNumber: created.revisionNumber,
          action: 'DRAFT_CREATED',
          affectedScope: 'revision',
          actor: 'Dev Preview Admin',
          timestamp: new Date().toISOString(),
        },
        ...prev.resultHistory,
      ],
    }))
    return created
  }
  return apiRequest<AdminResultRevision>(
    `/admin/events/${encodeURIComponent(eventId)}/results/draft`,
    { method: 'POST' },
  )
}

export async function createCorrectionRevision(
  revisionId: string,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const source = store.revisions.find((r) => r.revisionId === revisionId)
    if (!source) throw new Error('Source revision not found.')
    const existing = store.revisions.filter(
      (r) => r.eventId === source.eventId,
    )
    const maxRev = existing.reduce((m, r) => Math.max(m, r.revisionNumber), 0)
    const created: AdminResultRevision = {
      ...source,
      revisionId: makeDevId('rev'),
      revisionNumber: maxRev + 1,
      status: 'Draft',
      publishedAt: null,
      updatedAt: new Date().toISOString(),
    }
    updateDevStore((prev) => ({
      ...prev,
      revisions: [created, ...prev.revisions],
      resultHistory: [
        {
          historyId: makeDevId('hist'),
          revisionId: created.revisionId,
          revisionNumber: created.revisionNumber,
          action: 'CORRECTION_DRAFT_CREATED',
          affectedScope: 'revision',
          actor: 'Dev Preview Admin',
          timestamp: new Date().toISOString(),
        },
        ...prev.resultHistory,
      ],
    }))
    return created
  }
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/correction`,
    { method: 'POST' },
  )
}

export async function fetchResultRevision(
  revisionId: string,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const found = loadDevStore().revisions.find(
      (r) => r.revisionId === revisionId,
    )
    if (!found) throw new Error('Result revision not found.')
    return found
  }
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}`,
  )
}

export async function saveResultDraft(
  revisionId: string,
  payload: SaveResultDraftPayload,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    let updated: AdminResultRevision | undefined
    updateDevStore((prev) => ({
      ...prev,
      revisions: prev.revisions.map((rev) => {
        if (rev.revisionId !== revisionId) return rev
        const winners = payload.winners.map((slot) => {
          const entry = store.entries.find((e) => e.entryId === slot.entryId)
          return {
            winnerId: makeDevId('win'),
            entryId: slot.entryId,
            position: slot.position,
            departmentId: entry?.departmentId ?? '',
            departmentName: entry?.departmentName ?? 'Department',
            participationType: rev.participationType,
            members:
              entry?.members.map((m) => ({
                studentId: m.studentId,
                fullName: m.fullName,
                year: m.year,
              })) ?? [],
            status: 'active' as const,
          }
        })
        updated = {
          ...rev,
          winners,
          notAwardedPositions: payload.notAwardedPositions ?? [],
          updatedAt: new Date().toISOString(),
        }
        return updated
      }),
    }))
    if (!updated) throw new Error('Result revision not found.')
    return updated
  }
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
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const rev = store.revisions.find((r) => r.revisionId === revisionId)
    if (!rev) throw new Error('Result revision not found.')
    const rules = store.edition.scoringRules ?? DEFAULT_SCORING_RULES
    const scoreRows = rev.winners.map((w) => {
      const indPts =
        w.position === 1
          ? rev.participationType === 'group'
            ? rules.groupMemberFirst
            : rules.individualFirst
          : w.position === 2
            ? rev.participationType === 'group'
              ? rules.groupMemberSecond
              : rules.individualSecond
            : rev.participationType === 'group'
              ? rules.groupMemberThird
              : rules.individualThird
      const deptPts =
        rev.participationType === 'group'
          ? w.position === 1
            ? rules.groupTeamFirst
            : w.position === 2
              ? rules.groupTeamSecond
              : rules.groupTeamThird
          : indPts
      return {
        winnerId: w.winnerId,
        position: w.position,
        label: w.members.map((m) => m.fullName).join(', ') || w.departmentName,
        departmentName: w.departmentName,
        individualPointsPerMember: indPts,
        departmentPoints: deptPts,
        aggregatePoints: deptPts,
      }
    })
    const warnings: string[] = []
    if (
      rev.winners.length === 0 &&
      (rev.notAwardedPositions?.length ?? 0) === 0
    ) {
      warnings.push('No winners or Not Awarded positions have been set.')
    }
    return {
      valid:
        rev.winners.length > 0 || (rev.notAwardedPositions?.length ?? 0) > 0,
      warnings,
      errors:
        rev.winners.length === 0 &&
        (rev.notAwardedPositions?.length ?? 0) === 0
          ? ['Add at least one winner or explicitly mark a position Not Awarded.']
          : [],
      scoreRows,
      totalPointsDistributed: scoreRows.reduce(
        (sum, r) => sum + r.aggregatePoints,
        0,
      ),
    }
  }
  return apiRequest<ResultValidationPreview>(
    `/admin/results/${encodeURIComponent(revisionId)}/validate`,
    { method: 'POST' },
  )
}

export async function publishResultRevision(
  revisionId: string,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminResultRevision | undefined
    const target = loadDevStore().revisions.find(
      (r) => r.revisionId === revisionId,
    )
    if (!target) throw new Error('Result revision not found.')
    const now = new Date().toISOString()
    updateDevStore((prev) => ({
      ...prev,
      revisions: prev.revisions.map((r) => {
        if (r.revisionId === revisionId) {
          updated = {
            ...r,
            status: 'Published',
            withdrawnFromPublic: false,
            publishedAt: now,
            updatedAt: now,
          }
          return updated
        }
        if (r.eventId === target.eventId && r.status === 'Published') {
          return { ...r, status: 'Superseded', updatedAt: now }
        }
        return r
      }),
      events: prev.events.map((ev) =>
        ev.eventId === target.eventId
          ? { ...ev, publishedResultStatus: 'Published' }
          : ev,
      ),
      resultHistory: [
        {
          historyId: makeDevId('hist'),
          revisionId,
          revisionNumber: target.revisionNumber,
          action: 'PUBLISHED',
          affectedScope: 'whole_result',
          actor: 'Dev Preview Admin',
          timestamp: now,
        },
        ...prev.resultHistory,
      ],
    }))
    if (!updated) throw new Error('Result revision not found.')
    return updated
  }
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/publish`,
    { method: 'POST' },
  )
}

export async function bulkPublishResultRevisions(
  revisionIds: string[],
): Promise<{ publishedCount: number }> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    for (const id of revisionIds) {
      await publishResultRevision(id)
    }
    return { publishedCount: revisionIds.length }
  }
  return apiRequest<{ publishedCount: number }>('/admin/results/bulk-publish', {
    method: 'POST',
    body: { revisionIds },
  })
}

export async function withdrawResultFromPublic(
  revisionId: string,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminResultRevision | undefined
    const now = new Date().toISOString()
    updateDevStore((prev) => ({
      ...prev,
      revisions: prev.revisions.map((r) => {
        if (r.revisionId !== revisionId) return r
        updated = {
          ...r,
          withdrawnFromPublic: true,
          updatedAt: now,
        }
        return updated
      }),
      resultHistory: [
        {
          historyId: makeDevId('hist'),
          revisionId,
          revisionNumber: updated?.revisionNumber ?? 1,
          action: 'WITHDRAWN_FROM_PUBLIC',
          affectedScope: 'whole_result',
          actor: 'Dev Preview Admin',
          timestamp: now,
        },
        ...prev.resultHistory,
      ],
    }))
    if (!updated) throw new Error('Result revision not found.')
    return updated
  }
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/withdraw`,
    { method: 'POST' },
  )
}

export async function recallWholeResult(
  revisionId: string,
  payload: RecallResultPayload,
): Promise<AdminResultRevision> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminResultRevision | undefined
    const now = new Date().toISOString()
    updateDevStore((prev) => ({
      ...prev,
      revisions: prev.revisions.map((r) => {
        if (r.revisionId !== revisionId) return r
        updated = {
          ...r,
          status: 'Recalled',
          withdrawnFromPublic: true,
          updatedAt: now,
        }
        return updated
      }),
      resultHistory: [
        {
          historyId: makeDevId('hist'),
          revisionId,
          revisionNumber: updated?.revisionNumber ?? 1,
          action: 'RECALLED_WHOLE_RESULT',
          affectedScope: 'whole_result',
          reason: payload.reason,
          justification: payload.justification,
          actor: 'Dev Preview Admin',
          timestamp: now,
        },
        ...prev.resultHistory,
      ],
    }))
    if (!updated) throw new Error('Result revision not found.')
    return updated
  }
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
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminResultRevision | undefined
    let winnerLabel = ''
    const now = new Date().toISOString()
    updateDevStore((prev) => ({
      ...prev,
      revisions: prev.revisions.map((r) => {
        if (r.revisionId !== revisionId) return r
        updated = {
          ...r,
          winners: r.winners.map((w) => {
            if (w.winnerId !== winnerId) return w
            winnerLabel =
              w.members.map((m) => m.fullName).join(', ') || w.departmentName
            return { ...w, status: 'recalled', canRestore: true }
          }),
          updatedAt: now,
        }
        return updated
      }),
      resultHistory: [
        {
          historyId: makeDevId('hist'),
          revisionId,
          revisionNumber: updated?.revisionNumber ?? 1,
          action: 'RECALLED_WINNER',
          affectedScope: 'single_winner',
          affectedWinnerLabel: winnerLabel,
          reason: payload.reason,
          justification: payload.justification,
          actor: 'Dev Preview Admin',
          timestamp: now,
        },
        ...prev.resultHistory,
      ],
    }))
    if (!updated) throw new Error('Result revision not found.')
    return updated
  }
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
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: AdminResultRevision | undefined
    let winnerLabel = ''
    const now = new Date().toISOString()
    updateDevStore((prev) => ({
      ...prev,
      revisions: prev.revisions.map((r) => {
        if (r.revisionId !== revisionId) return r
        updated = {
          ...r,
          winners: r.winners.map((w) => {
            if (w.winnerId !== winnerId) return w
            winnerLabel =
              w.members.map((m) => m.fullName).join(', ') || w.departmentName
            return { ...w, status: 'active', canRestore: false }
          }),
          updatedAt: now,
        }
        return updated
      }),
      resultHistory: [
        {
          historyId: makeDevId('hist'),
          revisionId,
          revisionNumber: updated?.revisionNumber ?? 1,
          action: 'RESTORED_WINNER',
          affectedScope: 'single_winner',
          affectedWinnerLabel: winnerLabel,
          actor: 'Dev Preview Admin',
          timestamp: now,
        },
        ...prev.resultHistory,
      ],
    }))
    if (!updated) throw new Error('Result revision not found.')
    return updated
  }
  return apiRequest<AdminResultRevision>(
    `/admin/results/${encodeURIComponent(revisionId)}/winners/${encodeURIComponent(winnerId)}/restore`,
    { method: 'POST' },
  )
}

export async function fetchResultHistory(
  revisionId: string,
): Promise<ResultHistoryEntry[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return loadDevStore().resultHistory.filter(
      (h) => h.revisionId === revisionId,
    )
  }
  return apiRequest<ResultHistoryEntry[]>(
    `/admin/results/${encodeURIComponent(revisionId)}/history`,
  )
}
