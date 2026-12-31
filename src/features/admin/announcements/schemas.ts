import { z } from 'zod'

export const announcementFormSchema = z.object({
  title: z.string().trim().min(3, 'Title is required'),
  body: z.string().trim().min(5, 'Announcement body is required'),
  type: z.enum(['general', 'schedule', 'result', 'urgent']),
  priority: z.enum(['normal', 'high']),
  relatedEventId: z.string().trim().optional(),
  expiresAt: z.string().trim().optional(),
})

export type AnnouncementFormValues = z.infer<typeof announcementFormSchema>
