import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  adminEventKeys,
  createGroupEntry,
  createIndividualEntry,
  createOnstageEvent,
  fetchAdminEventDetail,
  fetchAdminEvents,
  fetchEventEntries,
  removeEventEntry,
  removeGroupEntryMember,
  setAdminEventStatus,
} from './api'
import type {
  AdminEventListParams,
  CreateGroupEntryPayload,
  CreateIndividualEntryPayload,
  CreateOnstageEventPayload,
} from './types'

export function useAdminEvents(params: AdminEventListParams = {}) {
  return useQuery({
    queryKey: adminEventKeys.list(params),
    queryFn: () => fetchAdminEvents(params),
  })
}

export function useAdminEventDetail(eventId: string) {
  return useQuery({
    queryKey: adminEventKeys.detail(eventId),
    queryFn: () => fetchAdminEventDetail(eventId),
    enabled: Boolean(eventId),
  })
}

export function useCreateOnstageEvent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateOnstageEventPayload) =>
      createOnstageEvent(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminEventKeys.all })
    },
  })
}

export function useSetEventStatus(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (active: boolean) => setAdminEventStatus(eventId, active),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminEventKeys.all })
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.detail(eventId),
      })
    },
  })
}

export function useEventEntries(eventId: string) {
  return useQuery({
    queryKey: adminEventKeys.entries(eventId),
    queryFn: () => fetchEventEntries(eventId),
    enabled: Boolean(eventId),
  })
}

export function useCreateIndividualEntry(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateIndividualEntryPayload) =>
      createIndividualEntry(eventId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.entries(eventId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.detail(eventId),
      })
    },
  })
}

export function useCreateGroupEntry(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateGroupEntryPayload) =>
      createGroupEntry(eventId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.entries(eventId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.detail(eventId),
      })
    },
  })
}

export function useRemoveEventEntry(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (entryId: string) => removeEventEntry(eventId, entryId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.entries(eventId),
      })
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.detail(eventId),
      })
    },
  })
}

export function useRemoveGroupMember(eventId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ entryId, studentId }: { entryId: string; studentId: string }) =>
      removeGroupEntryMember(eventId, entryId, studentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminEventKeys.entries(eventId),
      })
    },
  })
}
