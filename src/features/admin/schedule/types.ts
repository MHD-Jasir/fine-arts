import type { ScheduleItemStatus } from '../../public/schedule/types'

export interface AdminScheduleItem {
  scheduleId: string
  eventId?: string
  eventName?: string
  title: string
  date: string
  startTime?: string
  endTime?: string
  venue: string
  status: ScheduleItemStatus
  adminNote?: string
  updatedAt?: string
}

export interface ScheduleItemPayload {
  eventId?: string
  title: string
  date: string
  startTime?: string
  endTime?: string
  venue: string
  status: ScheduleItemStatus
  adminNote?: string
}
