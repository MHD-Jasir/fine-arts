export type ScheduleItemStatus =
  | 'Scheduled'
  | 'Ongoing'
  | 'Delayed'
  | 'Completed'
  | 'Cancelled'

export interface ScheduleItem {
  scheduleId: string
  eventId?: string
  title: string
  date: string
  startTime?: string
  endTime?: string
  venue: string
  status: ScheduleItemStatus
  stageType?: 'onstage' | 'offstage'
}
