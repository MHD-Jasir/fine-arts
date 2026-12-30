import { createBrowserRouter } from 'react-router-dom'
import { PublicLayout } from '../components/layout/PublicLayout'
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
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
