import type { EventClassification, StageType } from '../results/types'

export interface StudentGroupMember {
  studentId: string
  name: string
}

export interface StudentAchievement {
  eventId: string
  eventName: string
  classification: EventClassification
  stageType: StageType
  category: string
  position: 1 | 2 | 3
  pointsEarned: number
  departmentLabel?: string
  groupMembers?: StudentGroupMember[]
}

export interface PublicStudentProfile {
  studentId: string
  name: string
  departmentName: string
  year: string
  totalPoints: number
  achievements: StudentAchievement[]
}
