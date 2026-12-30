import { env, isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { devAnnouncementsFixture } from '../dev-fixtures'
import type { PublicAnnouncement } from './types'

export const announcementKeys = {
  all: ['announcements'] as const,
  detail: (announcementId: string) => ['announcement', announcementId] as const,
}

export async function fetchAnnouncements(): Promise<PublicAnnouncement[]> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    return devAnnouncementsFixture
  }

  return apiRequest<PublicAnnouncement[]>('/announcements')
}

export async function fetchAnnouncementDetail(
  announcementId: string,
): Promise<PublicAnnouncement> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    const found = devAnnouncementsFixture.find(
      (item) => item.announcementId === announcementId,
    )
    if (found) return found
  }

  return apiRequest<PublicAnnouncement>(
    `/announcements/${encodeURIComponent(announcementId)}`,
  )
}
