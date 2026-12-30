import { env, isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { devScheduleFixture } from '../dev-fixtures'
import type { ScheduleItem } from './types'

export const scheduleKeys = {
  all: ['schedule'] as const,
}

export async function fetchSchedule(): Promise<ScheduleItem[]> {
  if (!isApiConfigured && env.VITE_USE_DEV_FIXTURES) {
    return devScheduleFixture
  }

  return apiRequest<ScheduleItem[]>('/schedule')
}
