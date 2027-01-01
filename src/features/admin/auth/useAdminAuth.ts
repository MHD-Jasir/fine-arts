import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isApiConfigured, isSupabaseConfigured } from '../../../config/env'
import { getSupabaseClient } from '../../../lib/supabase'
import { adminAuthKeys, fetchAdminMe, signOutAdmin } from './api'
import {
  getDevPreviewAdminMe,
  isDevPreviewSessionActive,
  signOutDevPreview,
} from './dev-preview'
import type { AdminPermission } from './types'

export function useAdminAuth() {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [isSessionLoading, setIsSessionLoading] = useState<boolean>(
    isSupabaseConfigured,
  )
  const [isDevPreview, setIsDevPreview] = useState<boolean>(() =>
    isDevPreviewSessionActive(),
  )

  useEffect(() => {
    const syncDevSession = () => {
      setIsDevPreview(isDevPreviewSessionActive())
    }
    window.addEventListener('gulrang-dev-auth-change', syncDevSession)
    return () => {
      window.removeEventListener('gulrang-dev-auth-change', syncDevSession)
    }
  }, [])

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      setSession(null)
      setIsSessionLoading(false)
      return
    }

    let mounted = true
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session ?? null)
      setIsSessionLoading(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        setSession(nextSession ?? null)
        setIsSessionLoading(false)
        if (event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
          queryClient.removeQueries({ queryKey: ['admin'] })
        }
      },
    )

    return () => {
      mounted = false
      subscription.subscription.unsubscribe()
    }
  }, [queryClient])

  const meQuery = useQuery({
    queryKey: adminAuthKeys.me,
    queryFn: fetchAdminMe,
    enabled: Boolean(session) && isApiConfigured,
    retry: false,
  })

  const logout = async () => {
    if (isDevPreview) {
      signOutDevPreview()
    }
    await signOutAdmin()
    queryClient.removeQueries({ queryKey: ['admin'] })
  }

  const effectiveMe = isDevPreview ? getDevPreviewAdminMe() : meQuery.data

  const isMainAdmin = Boolean(
    effectiveMe &&
      (effectiveMe.role.toLowerCase() === 'admin' ||
        effectiveMe.role.toLowerCase() === 'super_admin'),
  )

  const hasPermission = (permission: AdminPermission): boolean => {
    const me = effectiveMe
    if (!me || !me.active) return false
    if (
      me.role.toLowerCase() === 'super_admin' ||
      me.role.toLowerCase() === 'admin'
    ) {
      if (me.permissions.length === 0) return true
    }
    return me.permissions.includes(permission)
  }

  return {
    session,
    isDevPreview,
    isSessionLoading,
    isAuthenticated: Boolean(session) || isDevPreview,
    me: effectiveMe,
    isMainAdmin,
    isMeLoading: isDevPreview ? false : meQuery.isLoading,
    meError: isDevPreview ? null : meQuery.error,
    refetchMe: meQuery.refetch,
    hasPermission,
    logout,
  }
}
