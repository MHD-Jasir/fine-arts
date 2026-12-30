export interface DepartmentPenalty {
  penaltyId: string
  departmentId: string
  departmentName: string
  deductionAmount: number
  remarks: string
  adminName: string
  createdAt: string
  reversed: boolean
  reversalReason?: string
  reversedAt?: string
}

export interface CreatePenaltyPayload {
  departmentId: string
  deductionAmount: number
  remarks: string
}

export interface ReversePenaltyPayload {
  reason: string
}
