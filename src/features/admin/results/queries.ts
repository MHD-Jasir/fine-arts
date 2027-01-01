import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { leaderboardKeys } from '../../public/leaderboards/api'
import { resultsKeys } from '../../public/results/api'
import {
  adminResultKeys,
  bulkPublishResultRevisions,
  createCorrectionRevision,
  createResultDraft,
  fetchAllAdminRevisions,
  fetchEventResultRevisions,
  fetchResultHistory,
  fetchResultRevision,
  publishResultRevision,
  recallSingleWinner,
  recallWholeResult,
  restoreRecalledWinner,
  saveResultDraft,
  validateResultRevision,
  withdrawResultFromPublic,
} from './api'
import type { RecallResultPayload, SaveResultDraftPayload } from './types'

export function useAllAdminRevisions() {
  return useQuery({
    queryKey: adminResultKeys.all,
    queryFn: fetchAllAdminRevisions,
  })
}

export function useBulkPublishResultRevisions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (revisionIds: string[]) =>
      bulkPublishResultRevisions(revisionIds),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminResultKeys.all })
      void queryClient.invalidateQueries({ queryKey: resultsKeys.all })
      void queryClient.invalidateQueries({ queryKey: leaderboardKeys.departments })
      void queryClient.invalidateQueries({ queryKey: ['individualLeaderboard'] })
    },
  })
}

export function useWithdrawResultFromPublic(revisionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => withdrawResultFromPublic(revisionId),
    onSuccess: (rev) => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.revision(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.byEvent(rev.eventId),
      })
      invalidatePublicResultImpact(queryClient, rev.eventId)
    },
  })
}

export function useEventResultRevisions(eventId: string) {
  return useQuery({
    queryKey: adminResultKeys.byEvent(eventId),
    queryFn: () => fetchEventResultRevisions(eventId),
    enabled: Boolean(eventId),
  })
}

export function useResultRevision(revisionId: string) {
  return useQuery({
    queryKey: adminResultKeys.revision(revisionId),
    queryFn: () => fetchResultRevision(revisionId),
    enabled: Boolean(revisionId),
  })
}

export function useResultHistory(revisionId: string) {
  return useQuery({
    queryKey: adminResultKeys.history(revisionId),
    queryFn: () => fetchResultHistory(revisionId),
    enabled: Boolean(revisionId),
  })
}

export function useCreateResultDraft(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => createResultDraft(eventId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.byEvent(eventId),
      })
    },
  })
}

export function useCreateCorrectionRevision() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (revisionId: string) => createCorrectionRevision(revisionId),
    onSuccess: (rev) => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.byEvent(rev.eventId),
      })
    },
  })
}

export function useSaveResultDraft(revisionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: SaveResultDraftPayload) =>
      saveResultDraft(revisionId, payload),
    onSuccess: (rev) => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.revision(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.byEvent(rev.eventId),
      })
    },
  })
}

export function useValidateResultRevision(revisionId: string) {
  return useMutation({
    mutationFn: () => validateResultRevision(revisionId),
  })
}

function invalidatePublicResultImpact(
  queryClient: ReturnType<typeof useQueryClient>,
  eventId: string,
) {
  void queryClient.invalidateQueries({ queryKey: resultsKeys.all })
  void queryClient.invalidateQueries({ queryKey: resultsKeys.detail(eventId) })
  void queryClient.invalidateQueries({ queryKey: leaderboardKeys.departments })
  void queryClient.invalidateQueries({ queryKey: ['individualLeaderboard'] })
  void queryClient.invalidateQueries({ queryKey: ['student'] })
}

export function usePublishResultRevision(revisionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => publishResultRevision(revisionId),
    onSuccess: (rev) => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.revision(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.byEvent(rev.eventId),
      })
      invalidatePublicResultImpact(queryClient, rev.eventId)
    },
  })
}

export function useRecallWholeResult(revisionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: RecallResultPayload) =>
      recallWholeResult(revisionId, payload),
    onSuccess: (rev) => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.revision(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.history(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.byEvent(rev.eventId),
      })
      invalidatePublicResultImpact(queryClient, rev.eventId)
    },
  })
}

export function useRecallSingleWinner(revisionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      winnerId,
      payload,
    }: {
      winnerId: string
      payload: RecallResultPayload
    }) => recallSingleWinner(revisionId, winnerId, payload),
    onSuccess: (rev) => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.revision(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.history(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.byEvent(rev.eventId),
      })
      invalidatePublicResultImpact(queryClient, rev.eventId)
    },
  })
}

export function useRestoreRecalledWinner(revisionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (winnerId: string) => restoreRecalledWinner(revisionId, winnerId),
    onSuccess: (rev) => {
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.revision(revisionId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminResultKeys.history(revisionId),
      })
      invalidatePublicResultImpact(queryClient, rev.eventId)
    },
  })
}
