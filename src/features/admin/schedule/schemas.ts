import { z } from 'zod'

export const scheduleStatusValues = [
  'Scheduled',
  'Ongoing',
  'Delayed',
  'Completed',
  'Cancelled',
] as const

export const scheduleFormSchema = z.object({
  eventId: z.string().trim().optional(),
  title: z.string().trim().min(2, 'Title is required'),
  date: z.string().trim().min(1, 'Date is required'),
  startTime: z.string().trim().optional(),
  endTime: z.string().trim().optional(),
  venue: z.string().trim().min(2, 'Venue is required'),
  status: z.enum(scheduleStatusValues),
  adminNote: z.string().trim().optional(),
})

export type ScheduleFormValues = z.infer<typeof scheduleFormSchema>
