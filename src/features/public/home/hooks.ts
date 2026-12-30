import { useQuery } from '@tanstack/react-query'
import { fetchFestivalMeta, homeKeys } from './api'

export function useFestivalMeta() {
  return useQuery({
    queryKey: homeKeys.meta,
    queryFn: fetchFestivalMeta,
    staleTime: 5 * 60_000,
  })
}
