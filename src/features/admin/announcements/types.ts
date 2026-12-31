import type {
  AnnouncementPriority,
  AnnouncementType,
} from '../../public/announcements/types'

export type AdminAnnouncementStatus = 'Draft' | 'Published' | 'Archived'

export interface AdminAnnouncement {
  announcementId: string
  title: string
  body: string
  type: AnnouncementType
  priority: AnnouncementPriority
  status: AdminAnnouncementStatus
  relatedEventId?: string
  relatedEventName?: string
  publishedAt?: string | null
  expiresAt?: string | null
  updatedAt?: string
}

export interface AnnouncementPayload {
  title: string
  body: string
  type: AnnouncementType
  priority: AnnouncementPriority
  relatedEventId?: string
  expiresAt?: string | null
}
