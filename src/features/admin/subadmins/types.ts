export interface SubAdminAccount {
  subAdminId: string
  fullName: string
  email: string
  active: boolean
  createdAt: string
}

export interface CreateSubAdminPayload {
  fullName: string
  email: string
  password: string
}
