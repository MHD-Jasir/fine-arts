import { useQuery } from '@tanstack/react-query'
import { usePublicRealtimeInvalidation } from '../../../lib/realtime'
import { fetchSchedule, scheduleKeys } from './api'

export function useSchedule() {
  usePublicRealtimeInvalidation({
    channelName: 'public:schedule',
    eventName: 'schedule_updated',
    queryKey: scheduleKeys.all,
  })

  return useQuery({
    queryKey: scheduleKeys.all,
    queryFn: fetchSchedule,
  })
}
