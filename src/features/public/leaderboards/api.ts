import { env, isApiConfigured } from '../../../config/env'
import { apiDownloadBlob, apiRequest } from '../../../lib/api-client'
import {
  devDepartmentLeaderboardFixture,
  devIndividualLeaderboardFixture,
} from '../dev-fixtures'
import type {
  DepartmentLeaderboardRow,
  IndividualLeaderboardFilter,
  IndividualLeaderboardParams,
  IndividualLeaderboardRow,
} from './types'

export const leaderboardKeys = {
  departments: ['departmentLeaderboard'] as const,
  individuals: (params: IndividualLeaderboardParams) =>
    ['individualLeaderboard', params] as const,
}

export async function fetchDepartmentLeaderboard(): Promise<
  DepartmentLeaderboardRow[]
> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    return devDepartmentLeaderboardFixture
  }

  return apiRequest<DepartmentLeaderboardRow[]>('/leaderboards/departments')
}

export async function fetchIndividualLeaderboard(
  params: IndividualLeaderboardParams,
): Promise<IndividualLeaderboardRow[]> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    const rows = devIndividualLeaderboardFixture[params.filter] ?? []
    return rows.filter((row) => {
      if (
        params.search &&
        !row.studentName.toLowerCase().includes(params.search.toLowerCase())
      ) {
        return false
      }
      if (params.department && row.departmentName !== params.department) {
        return false
      }
      if (params.year && row.year !== params.year) {
        return false
      }
      return true
    })
  }

  return apiRequest<IndividualLeaderboardRow[]>('/leaderboards/individuals', {
    params: {
      filter: params.filter,
      search: params.search,
      department: params.department,
      year: params.year,
    },
  })
}

export async function downloadIndividualLeaderboardCsv(
  filter: IndividualLeaderboardFilter,
): Promise<Blob> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    const rows = devIndividualLeaderboardFixture[filter] ?? []
    const header = 'Rank,Student Name,Department,Year,Points\n'
    const body = rows
      .map(
        (r) =>
          `${r.rank},"${r.studentName.replace(/"/g, '""')}","${r.departmentName.replace(/"/g, '""')}","${r.year}",${r.points}`,
      )
      .join('\n')
    return new Blob([header + body], { type: 'text/csv;charset=utf-8;' })
  }
  return apiDownloadBlob('/leaderboards/individuals/export', { filter })
}
