export interface AdminDepartment {
  departmentId: string
  name: string
  code: string
  active: boolean
  displayOrder: number
  createdAt?: string
  updatedAt?: string
}

export interface DepartmentPayload {
  name: string
  code: string
  displayOrder: number
}
