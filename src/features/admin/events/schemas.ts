import { z } from 'zod'

export const onstageEventSchema = z.object({
  name: z.string().trim().min(2, 'Event name is required'),
  code: z.string().trim().optional(),
  participationType: z.enum(['individual', 'group'], {
    error: 'Select individual or group',
  }),
  description: z.string().trim().optional(),
})

export type OnstageEventFormValues = z.infer<typeof onstageEventSchema>
