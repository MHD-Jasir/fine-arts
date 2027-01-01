import { z } from 'zod'

export const programSchema = z.object({
  name: z.string().trim().min(2, 'Program name is required'),
  code: z.string().trim().optional(),
  stageType: z.enum(['onstage', 'offstage'], {
    error: 'Select On-Stage or Off-Stage',
  }),
  participationType: z.enum(['individual', 'group'], {
    error: 'Select Individual or Group',
  }),
  date: z.string().trim().optional(),
  startTime: z.string().trim().optional(),
  endTime: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  description: z.string().trim().optional(),
  instructions: z.string().trim().optional(),
})

export const onstageEventSchema = programSchema
export type ProgramFormValues = z.infer<typeof programSchema>
export type OnstageEventFormValues = ProgramFormValues
