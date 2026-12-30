export type IndividualLeaderboardFilter =
  | 'overall'
  | 'sargapradipa'
  | 'kalapratibha'
  | 'kalathilakam'

export interface DepartmentLeaderboardRow {
  rank: number
  departmentId: string
  departmentName: string
  earnedPoints: number
  penaltyPoints: number
  finalPoints: number
}

export interface IndividualLeaderboardRow {
  rank: number
  studentId: string
  studentName: string
  departmentName: string
  year: string
  points: number
}

export interface IndividualLeaderboardParams {
  filter: IndividualLeaderboardFilter
  search?: string
  department?: string
  year?: string
}
