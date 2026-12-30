import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminAnnouncements } from '../dev-fixtures-v3'
import type { AdminAnnouncement, AnnouncementPayload } from './types'

export const adminAnnouncementKeys = {
  all: ['admin', 'announcements'] as const,
}

export async function fetchAdminAnnouncements(): Promise<AdminAnnouncement[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminAnnouncements
  }
  return apiRequest<AdminAnnouncement[]>('/admin/announcements')
}

export async function createAnnouncementDraft(
  payload: AnnouncementPayload,
): Promise<AdminAnnouncement> {
  return apiRequest<AdminAnnouncement>('/admin/announcements', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAnnouncementDraft(
  announcementId: string,
  payload: AnnouncementPayload,
): Promise<AdminAnnouncement> {
  return apiRequest<AdminAnnouncement>(
    `/admin/announcements/${encodeURIComponent(announcementId)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  )
}

export async function publishAnnouncement(
  announcementId: string,
): Promise<AdminAnnouncement> {
  return apiRequest<AdminAnnouncement>(
    `/admin/announcements/${encodeURIComponent(announcementId)}/publish`,
    { method: 'POST' },
  )
}

export async function archiveAnnouncement(
  announcementId: string,
): Promise<AdminAnnouncement> {
  return apiRequest<AdminAnnouncement>(
    `/admin/announcements/${encodeURIComponent(announcementId)}/archive`,
    { method: 'POST' },
  )
}
