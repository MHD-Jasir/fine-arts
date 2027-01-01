import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminDashboardSummary } from '../dev-fixtures'
import { loadDevStore } from '../dev-store'
import type { AdminDashboardSummary } from './types'

export const adminDashboardKeys = {
  summary: ['admin', 'dashboard', 'summary'] as const,
}

export async function fetchAdminDashboardSummary(): Promise<AdminDashboardSummary> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    const store = loadDevStore()
    return {
      ...devAdminDashboardSummary,
      totalActiveStudents: store.students.filter((s) => s.active).length,
      totalActiveDepartments: store.departments.filter((d) => d.active).length,
      totalActiveEvents: store.events.filter((e) => e.active).length,
      publishedResultsCount: store.revisions.filter(
        (r) => r.status === 'Published',
      ).length,
      draftResultsRequiringReviewCount: store.revisions.filter(
        (r) => r.status === 'Draft',
      ).length,
      recentAnnouncements: store.announcements
        .filter((a) => a.status === 'Published')
        .slice(0, 5)
        .map((a) => ({
          announcementId: a.announcementId,
          title: a.title,
          publishedAt: a.publishedAt ?? new Date().toISOString(),
        })),
      upcomingScheduleItems: store.schedule.slice(0, 5).map((s) => ({
        scheduleId: s.scheduleId,
        title: s.title,
        date: s.date,
        startTime: s.startTime,
        venue: s.venue,
        status: s.status,
      })),
    }
  }
  return apiRequest<AdminDashboardSummary>('/admin/dashboard/summary')
}
