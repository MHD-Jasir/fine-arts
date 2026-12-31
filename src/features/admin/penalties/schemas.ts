import { z } from 'zod'

export const penaltyFormSchema = z.object({
  departmentId: z.string().trim().min(1, 'Select a department'),
  deductionAmount: z
    .number({ error: 'Enter a valid deduction amount' })
    .positive('Deduction amount must be positive'),
  remarks: z.string().trim().min(5, 'Mandatory remarks/justification required'),
})

export type PenaltyFormValues = z.infer<typeof penaltyFormSchema>
