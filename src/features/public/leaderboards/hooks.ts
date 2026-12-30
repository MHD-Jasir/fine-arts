import { useQuery } from '@tanstack/react-query'
import {
  fetchDepartmentLeaderboard,
  fetchIndividualLeaderboard,
  leaderboardKeys,
} from './api'
import type { IndividualLeaderboardParams } from './types'

export function useDepartmentLeaderboard() {
  return useQuery({
    queryKey: leaderboardKeys.departments,
    queryFn: fetchDepartmentLeaderboard,
  })
}

export function useIndividualLeaderboard(params: IndividualLeaderboardParams) {
  return useQuery({
    queryKey: leaderboardKeys.individuals(params),
    queryFn: () => fetchIndividualLeaderboard(params),
  })
}
