export interface AdminDashboardActivityItem {
  id: string
  action: string
  actor?: string
  timestamp: string
  summary: string
}

export interface AdminDashboardSummary {
  totalActiveStudents: number
  totalActiveDepartments: number
  totalActiveEvents: number
  publishedResultsCount: number
  draftResultsRequiringReviewCount?: number
  recentAnnouncements: {
    announcementId: string
    title: string
    publishedAt: string
  }[]
  upcomingScheduleItems: {
    scheduleId: string
    title: string
    date: string
    startTime?: string
    venue: string
    status: string
  }[]
  recentActivity?: AdminDashboardActivityItem[]
}
