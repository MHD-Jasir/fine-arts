import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { scheduleKeys } from '../../public/schedule/api'
import type { ScheduleItemStatus } from '../../public/schedule/types'
import {
  adminScheduleKeys,
  createAdminScheduleItem,
  fetchAdminSchedule,
  updateAdminScheduleItem,
  updateAdminScheduleStatus,
} from './api'
import type { ScheduleItemPayload } from './types'

export function useAdminSchedule() {
  return useQuery({
    queryKey: adminScheduleKeys.all,
    queryFn: fetchAdminSchedule,
  })
}

export function useCreateScheduleItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ScheduleItemPayload) =>
      createAdminScheduleItem(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminScheduleKeys.all })
      void queryClient.invalidateQueries({ queryKey: scheduleKeys.all })
    },
  })
}

export function useUpdateScheduleStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      scheduleId,
      status,
    }: {
      scheduleId: string
      status: ScheduleItemStatus
    }) => updateAdminScheduleStatus(scheduleId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminScheduleKeys.all })
      void queryClient.invalidateQueries({ queryKey: scheduleKeys.all })
    },
  })
}

export function useUpdateScheduleItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      scheduleId,
      payload,
    }: {
      scheduleId: string
      payload: ScheduleItemPayload
    }) => updateAdminScheduleItem(scheduleId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminScheduleKeys.all })
      void queryClient.invalidateQueries({ queryKey: scheduleKeys.all })
    },
  })
}