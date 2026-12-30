import { useQuery } from '@tanstack/react-query'
import { usePublicRealtimeInvalidation } from '../../../lib/realtime'
import {
  announcementKeys,
  fetchAnnouncementDetail,
  fetchAnnouncements,
} from './api'

export function useAnnouncements() {
  usePublicRealtimeInvalidation({
    channelName: 'public:announcements',
    eventName: 'announcements_updated',
    queryKey: announcementKeys.all,
  })

  return useQuery({
    queryKey: announcementKeys.all,
    queryFn: fetchAnnouncements,
  })
}

export function useAnnouncementDetail(announcementId: string) {
  usePublicRealtimeInvalidation({
    channelName: 'public:announcements',
    eventName: 'announcements_updated',
    queryKey: announcementKeys.detail(announcementId),
    enabled: Boolean(announcementId),
  })

  return useQuery({
    queryKey: announcementKeys.detail(announcementId),
    queryFn: () => fetchAnnouncementDetail(announcementId),
    enabled: Boolean(announcementId),
  })
}
