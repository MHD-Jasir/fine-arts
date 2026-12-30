import { env, isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { devStudentProfileFixture } from '../dev-fixtures'
import type { PublicStudentProfile } from './types'

export const studentKeys = {
  detail: (studentId: string) => ['student', studentId] as const,
}

export async function fetchPublicStudentProfile(
  studentId: string,
): Promise<PublicStudentProfile> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    const found = devStudentProfileFixture[studentId]
    if (found) return found
  }

  return apiRequest<PublicStudentProfile>(
    `/students/${encodeURIComponent(studentId)}`,
  )
}
