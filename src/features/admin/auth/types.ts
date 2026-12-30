export type AdminRole = string

export type AdminPermission =
  | 'dashboard:read'
  | 'students:read'
  | 'students:write'
  | 'departments:read'
  | 'departments:write'
  | 'events:read'
  | 'events:write'
  | 'entries:read'
  | 'entries:write'
  | 'imports:read'
  | 'imports:write'
  | string

export interface AdminMe {
  userId: string
  email: string
  fullName?: string
  role: AdminRole
  active: boolean
  permissions: AdminPermission[]
}
