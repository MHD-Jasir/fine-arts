import { describe, expect, it } from 'vitest'
import { penaltyFormSchema } from '../schemas'

describe('penaltyFormSchema', () => {
  it('rejects non-positive deduction amounts and short remarks', () => {
    const res = penaltyFormSchema.safeParse({
      departmentId: 'dept-1',
      deductionAmount: -5,
      remarks: 'no',
    })
    expect(res.success).toBe(false)
  })

  it('accepts valid positive deduction and mandatory remarks', () => {
    const res = penaltyFormSchema.safeParse({
      departmentId: 'dept-1',
      deductionAmount: 5,
      remarks: 'Late stage reporting after two announcements',
    })
    expect(res.success).toBe(true)
  })
})
