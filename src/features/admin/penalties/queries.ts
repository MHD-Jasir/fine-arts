import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { leaderboardKeys } from '../../public/leaderboards/api'
import {
  adminPenaltyKeys,
  createAdminPenalty,
  fetchAdminPenalties,
  reverseAdminPenalty,
  updateAdminPenalty,
} from './api'
import type { CreatePenaltyPayload, ReversePenaltyPayload } from './types'

export function useAdminPenalties() {
  return useQuery({
    queryKey: adminPenaltyKeys.all,
    queryFn: fetchAdminPenalties,
  })
}

export function useCreatePenalty() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePenaltyPayload) => createAdminPenalty(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminPenaltyKeys.all })
      void queryClient.invalidateQueries({
        queryKey: leaderboardKeys.departments,
      })
    },
  })
}

export function useUpdatePenalty() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      penaltyId,
      payload,
    }: {
      penaltyId: string
      payload: CreatePenaltyPayload
    }) => updateAdminPenalty(penaltyId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminPenaltyKeys.all })
      void queryClient.invalidateQueries({
        queryKey: leaderboardKeys.departments,
      })
    },
  })
}

export function useReversePenalty() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      penaltyId,
      payload,
    }: {
      penaltyId: string
      payload: ReversePenaltyPayload
    }) => reverseAdminPenalty(penaltyId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminPenaltyKeys.all })
      void queryClient.invalidateQueries({
        queryKey: leaderboardKeys.departments,
      })
    },
  })
}
