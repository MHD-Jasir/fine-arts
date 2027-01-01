export type ScheduleItemStatus =
  | 'Upcoming'
  | 'Ongoing'
  | 'Delayed'
  | 'Completed'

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
