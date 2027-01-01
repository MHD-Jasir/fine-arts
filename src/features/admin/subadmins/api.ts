import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { DEV_PREVIEW_EMAIL, isDevPreviewSessionActive } from '../auth/dev-preview'
import { loadDevStore, makeDevId, updateDevStore } from '../dev-store'
import type { CreateSubAdminPayload, SubAdminAccount } from './types'

export const adminSubAdminKeys = {
  all: ['admin', 'sub-admins'] as const,
}

export async function fetchSubAdmins(): Promise<SubAdminAccount[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return (loadDevStore().subAdmins ?? []).map(({ password: _p, ...rest }) => rest)
  }
  return apiRequest<SubAdminAccount[]>('/admin/sub-admins')
}

export async function createSubAdmin(
  payload: CreateSubAdminPayload,
): Promise<SubAdminAccount> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    const existing = store.subAdmins ?? []
    if (existing.length >= 3) {
      throw new Error('Maximum of 3 sub-admin accounts allowed.')
    }
    const normalizedEmail = payload.email.trim().toLowerCase()
    if (
      normalizedEmail === DEV_PREVIEW_EMAIL ||
      existing.some((s) => s.email.toLowerCase() === normalizedEmail)
    ) {
      throw new Error('An administrator account with this email already exists.')
    }
    const created = {
      subAdminId: makeDevId('sub'),
      fullName: payload.fullName.trim(),
      email: normalizedEmail,
      password: payload.password,
      active: true,
      createdAt: new Date().toISOString(),
    }
    updateDevStore((prev) => ({
      ...prev,
      subAdmins: [...(prev.subAdmins ?? []), created],
    }))
    const { password: _p, ...safe } = created
    return safe
  }
  return apiRequest<SubAdminAccount>('/admin/sub-admins', {
    method: 'POST',
    body: payload,
  })
}

export async function setSubAdminStatus(
  subAdminId: string,
  active: boolean,
): Promise<SubAdminAccount> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    let updated: SubAdminAccount | undefined
    updateDevStore((prev) => ({
      ...prev,
      subAdmins: (prev.subAdmins ?? []).map((s) => {
        if (s.subAdminId !== subAdminId) return s
        const next = { ...s, active }
        const { password: _p, ...safe } = next
        updated = safe
        return next
      }),
    }))
    if (!updated) throw new Error('Sub-admin account not found.')
    return updated
  }
  return apiRequest<SubAdminAccount>(
    `/admin/sub-admins/${encodeURIComponent(subAdminId)}/status`,
    {
      method: 'PATCH',
      body: { active },
    },
  )
}

export async function deleteSubAdmin(subAdminId: string): Promise<void> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    updateDevStore((prev) => ({
      ...prev,
      subAdmins: (prev.subAdmins ?? []).filter(
        (s) => s.subAdminId !== subAdminId,
      ),
    }))
    return
  }
  return apiRequest<void>(
    `/admin/sub-admins/${encodeURIComponent(subAdminId)}`,
    {
      method: 'DELETE',
    },
  )
}
