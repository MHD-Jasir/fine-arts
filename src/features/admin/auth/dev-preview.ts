import { isApiConfigured, isSupabaseConfigured } from '../../../config/env'
import { loadDevStore } from '../dev-store'
import type { AdminMe } from './types'

export const DEV_PREVIEW_EMAIL = 'dev@mamocollege.local'
export const DEV_PREVIEW_PASSWORD = 'dev-preview-123'
const DEV_SESSION_KEY = 'gulrang_dev_preview_admin'
const DEV_SUBADMIN_EMAIL_KEY = 'gulrang_dev_preview_subadmin_email'

export const isDevPreviewAvailable =
  import.meta.env.DEV && (!isSupabaseConfigured || !isApiConfigured)

export const devPreviewAdminMe: AdminMe = {
  userId: 'dev-preview-admin',
  email: DEV_PREVIEW_EMAIL,
  fullName: 'Main Administrator',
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
    'subadmins:manage',
  ],
}

export function getDevPreviewAdminMe(): AdminMe {
  if (typeof window === 'undefined') return devPreviewAdminMe
  const subEmail = window.sessionStorage.getItem(DEV_SUBADMIN_EMAIL_KEY)
  if (subEmail) {
    const sub = (loadDevStore().subAdmins ?? []).find(
      (s) => s.email.toLowerCase() === subEmail.toLowerCase() && s.active,
    )
    if (sub) {
      return {
        userId: sub.subAdminId,
        email: sub.email,
        fullName: sub.fullName,
        role: 'sub_admin',
        active: true,
        permissions: [
          'dashboard:read',
          'events:read',
          'events:write',
          'results:read',
          'results:write',
          'students:read',
          'students:write',
          'entries:read',
          'entries:write',
        ],
      }
    }
  }
  return devPreviewAdminMe
}

export function isDevPreviewSessionActive(): boolean {
  if (!isDevPreviewAvailable || typeof window === 'undefined') return false
  return window.sessionStorage.getItem(DEV_SESSION_KEY) === 'active'
}

export function signInDevPreview(email: string, password: string): boolean {
  if (!isDevPreviewAvailable || typeof window === 'undefined') return false
  const normalized = email.trim().toLowerCase()
  if (normalized === DEV_PREVIEW_EMAIL && password === DEV_PREVIEW_PASSWORD) {
    window.sessionStorage.removeItem(DEV_SUBADMIN_EMAIL_KEY)
    window.sessionStorage.setItem(DEV_SESSION_KEY, 'active')
    window.dispatchEvent(new Event('gulrang-dev-auth-change'))
    return true
  }
  const sub = (loadDevStore().subAdmins ?? []).find(
    (s) =>
      s.email.toLowerCase() === normalized &&
      s.password === password &&
      s.active,
  )
  if (sub) {
    window.sessionStorage.setItem(DEV_SUBADMIN_EMAIL_KEY, sub.email)
    window.sessionStorage.setItem(DEV_SESSION_KEY, 'active')
    window.dispatchEvent(new Event('gulrang-dev-auth-change'))
    return true
  }
  return false
}

export function signOutDevPreview(): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(DEV_SESSION_KEY)
  window.sessionStorage.removeItem(DEV_SUBADMIN_EMAIL_KEY)
  window.dispatchEvent(new Event('gulrang-dev-auth-change'))
}
