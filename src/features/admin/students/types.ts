export type StudentYear = '1' | '2' | '3' | 'PG1' | 'PG2'
export type StudentGender = 'male' | 'female' | 'other'

export interface AdminStudent {
  studentId: string
  fullName: string
  studentCode?: string
  departmentId: string
  departmentName: string
  year: StudentYear
  gender: StudentGender
  active: boolean
  createdAt?: string
  updatedAt?: string
}

export interface AdminStudentListParams {
  search?: string
  departmentId?: string
  year?: StudentYear | ''
  gender?: StudentGender | ''
  active?: 'true' | 'false' | ''
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface AdminStudentDetail extends AdminStudent {
  participations: {
    entryId: string
    eventId: string
    eventName: string
    participationType: 'individual' | 'group'
    stageType: 'onstage' | 'offstage'
  }[]
  achievements: {
    eventId: string
    eventName: string
    position: 1 | 2 | 3
    pointsEarned: number
    status: string
  }[]
}

export interface CreateStudentPayload {
  fullName: string
  studentCode?: string
  departmentId: string
  year: StudentYear
  gender: StudentGender
}

export interface UpdateStudentPayload {
  fullName: string
  studentCode?: string
  departmentId: string
  year: StudentYear
  gender: StudentGender
}
