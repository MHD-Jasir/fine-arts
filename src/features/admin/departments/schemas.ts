import { z } from 'zod'

export const departmentSchema = z.object({
  name: z.string().trim().min(2, 'Department name is required'),
  code: z
    .string()
    .trim()
    .min(1, 'Department code is required')
    .max(20, 'Department code must be 20 characters or fewer'),
  displayOrder: z
    .number({ error: 'Display order must be a number' })
    .int('Display order must be a whole number')
    .min(0, 'Display order cannot be negative'),
})

export type DepartmentFormValues = z.infer<typeof departmentSchema>
