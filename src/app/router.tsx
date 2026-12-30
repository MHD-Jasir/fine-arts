import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AdminLayout } from '../components/layout/AdminLayout'
import { PublicLayout } from '../components/layout/PublicLayout'
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage'
import { AdminDepartmentsPage } from '../pages/admin/AdminDepartmentsPage'
import { AdminEventDetailPage } from '../pages/admin/AdminEventDetailPage'
import { AdminEventEntriesPage } from '../pages/admin/AdminEventEntriesPage'
import { AdminEventNewPage } from '../pages/admin/AdminEventNewPage'
import { AdminEventsPage } from '../pages/admin/AdminEventsPage'
import { AdminImportsPage } from '../pages/admin/AdminImportsPage'
import { AdminLoginPage } from '../pages/admin/AdminLoginPage'
import { AdminStudentDetailPage } from '../pages/admin/AdminStudentDetailPage'
import { AdminStudentNewPage } from '../pages/admin/AdminStudentNewPage'
import { AdminStudentsPage } from '../pages/admin/AdminStudentsPage'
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
    ],
  },
  {
    element: <PublicLayout />,
    children: [{ path: '*', element: <NotFoundPage /> }],
  },
])
