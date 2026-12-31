import { isSupabaseConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { getSupabaseClient } from '../../../lib/supabase'
import type { AdminMe } from './types'

export const adminAuthKeys = {
  me: ['admin', 'me'] as const,
}

export async function fetchAdminMe(): Promise<AdminMe> {
  return apiRequest<AdminMe>('/admin/me')
}

export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Supabase Auth is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing).',
    )
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    throw new Error(error.message)
  }
}

export async function signOutAdmin(): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) {
    throw new Error(error.message)
  }
}
