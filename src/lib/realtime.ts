import { useEffect } from 'react'
import { useQueryClient, type QueryKey } from '@tanstack/react-query'
import { getSupabaseClient } from './supabase'

export interface PublicRealtimeOptions {
  /**
   * Public-safe Supabase Realtime channel name (e.g. "public:schedule", "public:announcements").
   * Confirm exact channel/event names with the backend specification.
   */
  channelName: string
  eventName: string
  queryKey: QueryKey
  enabled?: boolean
}

/**
 * Subscribes to public-safe notifications and invalidates the authoritative query
 * on notification, window focus, or reconnect. Never trusts payload data as authoritative.
 */
export function usePublicRealtimeInvalidation({
  channelName,
  eventName,
  queryKey,
  enabled = true,
}: PublicRealtimeOptions): void {
  const queryClient = useQueryClient()
  const serializedKey = JSON.stringify(queryKey)

  useEffect(() => {
    if (!enabled) return

    const parsedKey = JSON.parse(serializedKey) as QueryKey
    const invalidate = () => {
      void queryClient.invalidateQueries({ queryKey: parsedKey })
    }

    const handleOnline = () => invalidate()
    window.addEventListener('online', handleOnline)

    const supabase = getSupabaseClient()
    if (!supabase) {
      return () => {
        window.removeEventListener('online', handleOnline)
      }
    }

    const channel = supabase
      .channel(channelName)
      .on('broadcast', { event: eventName }, invalidate)
      .subscribe()

    return () => {
      window.removeEventListener('online', handleOnline)
      void supabase.removeChannel(channel)
    }
  }, [channelName, eventName, enabled, queryClient, serializedKey])
}
