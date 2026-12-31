import { isApiConfigured, isSupabaseConfigured } from '../../../config/env'
import type { AdminMe } from './types'

export const DEV_PREVIEW_EMAIL = 'dev@mamocollege.local'
export const DEV_PREVIEW_PASSWORD = 'dev-preview-123'
const DEV_SESSION_KEY = 'gulrang_dev_preview_admin'

export const isDevPreviewAvailable =
  import.meta.env.DEV && (!isSupabaseConfigured || !isApiConfigured)

export const devPreviewAdminMe: AdminMe = {
  userId: 'dev-preview-admin',
  email: DEV_PREVIEW_EMAIL,
  fullName: 'Dev Preview Admin',
  role: 'admin',
  active: true,
  permissions: [
    'dashboard:read',
    'students:read',
    'students:write',
    'departments:read',
    'departments:write',
    'events:read',
    'events:write',
    'entries:read',
    'entries:write',
    'imports:read',
    'imports:write',
    'results:read',
    'results:write',
    'penalties:read',
    'penalties:write',
    'schedule:read',
    'schedule:write',
    'announcements:read',
    'announcements:write',
    'templates:read',
    'templates:write',
    'audit:read',
  ],
}

export function isDevPreviewSessionActive(): boolean {
  if (!isDevPreviewAvailable || typeof window === 'undefined') return false
  return window.sessionStorage.getItem(DEV_SESSION_KEY) === 'active'
}

export function signInDevPreview(email: string, password: string): boolean {
  if (!isDevPreviewAvailable || typeof window === 'undefined') return false
  if (
    email.trim().toLowerCase() === DEV_PREVIEW_EMAIL &&
    password === DEV_PREVIEW_PASSWORD
  ) {
    window.sessionStorage.setItem(DEV_SESSION_KEY, 'active')
    window.dispatchEvent(new Event('gulrang-dev-auth-change'))
    return true
  }
  return false
}

export function signOutDevPreview(): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(DEV_SESSION_KEY)
  window.dispatchEvent(new Event('gulrang-dev-auth-change'))
}
