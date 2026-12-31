import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AdminLayout } from '../components/layout/AdminLayout'
import { PublicLayout } from '../components/layout/PublicLayout'
import { AdminAnnouncementsPage } from '../pages/admin/AdminAnnouncementsPage'
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage'
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage'
import { AdminDepartmentsPage } from '../pages/admin/AdminDepartmentsPage'
import { AdminEventDetailPage } from '../pages/admin/AdminEventDetailPage'
import { AdminEventEntriesPage } from '../pages/admin/AdminEventEntriesPage'
import { AdminEventNewPage } from '../pages/admin/AdminEventNewPage'
import { AdminEventResultsPage } from '../pages/admin/AdminEventResultsPage'
import { AdminEventsPage } from '../pages/admin/AdminEventsPage'
import { AdminImportsPage } from '../pages/admin/AdminImportsPage'
import { AdminLoginPage } from '../pages/admin/AdminLoginPage'
import { AdminPenaltiesPage } from '../pages/admin/AdminPenaltiesPage'
import { AdminResultEditorPage } from '../pages/admin/AdminResultEditorPage'
import { AdminResultHistoryPage } from '../pages/admin/AdminResultHistoryPage'
import { AdminSchedulePage } from '../pages/admin/AdminSchedulePage'
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage'
import { AdminStudentDetailPage } from '../pages/admin/AdminStudentDetailPage'
import { AdminStudentNewPage } from '../pages/admin/AdminStudentNewPage'
import { AdminStudentsPage } from '../pages/admin/AdminStudentsPage'
import { AdminTemplatesPage } from '../pages/admin/AdminTemplatesPage'
import { AnnouncementDetailPage } from '../pages/public/AnnouncementDetailPage'
import { AnnouncementsPage } from '../pages/public/AnnouncementsPage'
import { HomePage } from '../pages/public/HomePage'
import { LeaderboardPage } from '../pages/public/LeaderboardPage'
import { NotFoundPage } from '../pages/public/NotFoundPage'
import { ResultDetailPage } from '../pages/public/ResultDetailPage'
import { ResultsPage } from '../pages/public/ResultsPage'
import { SchedulePage } from '../pages/public/SchedulePage'
import { StudentProfilePage } from '../pages/public/StudentProfilePage'

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/results', element: <ResultsPage /> },
      { path: '/results/:eventId', element: <ResultDetailPage /> },
      { path: '/leaderboard', element: <LeaderboardPage defaultTab="departments" /> },
      {
        path: '/leaderboard/departments',
        element: <LeaderboardPage defaultTab="departments" />,
      },
      {
        path: '/leaderboard/students',
        element: <LeaderboardPage defaultTab="students" />,
      },
      { path: '/students/:studentId', element: <StudentProfilePage /> },
      { path: '/schedule', element: <SchedulePage /> },
      { path: '/announcements', element: <AnnouncementsPage /> },
      {
        path: '/announcements/:announcementId',
        element: <AnnouncementDetailPage />,
      },
    ],
  },
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboardPage /> },
      {
        path: 'students',
        element: (
          <ProtectedRoute requiredPermission="students:read">
            <AdminStudentsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'students/new',
        element: (
          <ProtectedRoute requiredPermission="students:write">
            <AdminStudentNewPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'students/:studentId',
        element: (
          <ProtectedRoute requiredPermission="students:read">
            <AdminStudentDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'departments',
        element: (
          <ProtectedRoute requiredPermission="departments:read">
            <AdminDepartmentsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'events',
        element: (
          <ProtectedRoute requiredPermission="events:read">
            <AdminEventsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'events/new',
        element: (
          <ProtectedRoute requiredPermission="events:write">
            <AdminEventNewPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'events/:eventId',
        element: (
          <ProtectedRoute requiredPermission="events:read">
            <AdminEventDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'events/:eventId/entries',
        element: (
          <ProtectedRoute requiredPermission="entries:read">
            <AdminEventEntriesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'imports',
        element: (
          <ProtectedRoute requiredPermission="imports:read">
            <AdminImportsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'events/:eventId/results',
        element: (
          <ProtectedRoute requiredPermission="results:read">
            <AdminEventResultsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'results/:revisionId',
        element: (
          <ProtectedRoute requiredPermission="results:read">
            <AdminResultEditorPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'results/:revisionId/history',
        element: (
          <ProtectedRoute requiredPermission="results:read">
            <AdminResultHistoryPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'penalties',
        element: (
          <ProtectedRoute requiredPermission="penalties:read">
            <AdminPenaltiesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'schedule',
        element: (
          <ProtectedRoute requiredPermission="schedule:read">
            <AdminSchedulePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'announcements',
        element: (
          <ProtectedRoute requiredPermission="announcements:read">
            <AdminAnnouncementsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'templates',
        element: (
          <ProtectedRoute requiredPermission="templates:read">
            <AdminTemplatesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'audit-logs',
        element: (
          <ProtectedRoute requiredPermission="audit:read">
            <AdminAuditLogsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'settings',
        element: <AdminSettingsPage />,
      },
    ],
  },
  {
    element: <PublicLayout />,
    children: [{ path: '*', element: <NotFoundPage /> }],
  },
])
