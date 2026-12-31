import { z } from 'zod'

export const studentYearValues = ['1', '2', '3', 'PG1', 'PG2'] as const
export const studentGenderValues = ['male', 'female', 'other'] as const

export const studentFormSchema = z.object({
  year: z.enum(studentYearValues, {
    error: 'Please select a year',
  }),
  departmentId: z.string().trim().min(1, 'Please select a department'),
  gender: z.enum(studentGenderValues, {
    error: 'Please select a gender',
  }),
  fullName: z.string().trim().min(2, 'Full name is required'),
  studentCode: z.string().trim().optional(),
})

export type StudentFormValues = z.infer<typeof studentFormSchema>
