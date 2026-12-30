import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { announcementKeys } from '../../public/announcements/api'
import {
  adminAnnouncementKeys,
  archiveAnnouncement,
  createAnnouncementDraft,
  fetchAdminAnnouncements,
  publishAnnouncement,
  updateAnnouncementDraft,
} from './api'
import type { AnnouncementPayload } from './types'

export function useAdminAnnouncements() {
  return useQuery({
    queryKey: adminAnnouncementKeys.all,
    queryFn: fetchAdminAnnouncements,
  })
}

export function useCreateAnnouncementDraft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: AnnouncementPayload) =>
      createAnnouncementDraft(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminAnnouncementKeys.all,
      })
    },
  })
}

export function useUpdateAnnouncementDraft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      announcementId,
      payload,
    }: {
      announcementId: string
      payload: AnnouncementPayload
    }) => updateAnnouncementDraft(announcementId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminAnnouncementKeys.all,
      })
    },
  })
}

export function usePublishAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (announcementId: string) => publishAnnouncement(announcementId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminAnnouncementKeys.all,
      })
      void queryClient.invalidateQueries({ queryKey: announcementKeys.all })
    },
  })
}

export function useArchiveAnnouncement() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (announcementId: string) => archiveAnnouncement(announcementId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminAnnouncementKeys.all,
      })
      void queryClient.invalidateQueries({ queryKey: announcementKeys.all })
    },
  })
}
