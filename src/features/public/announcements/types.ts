export type AnnouncementType = 'general' | 'schedule' | 'result' | 'urgent'
export type AnnouncementPriority = 'normal' | 'high'

export interface PublicAnnouncement {
  announcementId: string
  title: string
  type: AnnouncementType
  priority: AnnouncementPriority
  publishedAt: string
  summary: string
  body: string
  relatedEventId?: string
  relatedEventName?: string
}
