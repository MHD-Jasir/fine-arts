import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Building2,
  Calendar,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Medal,
  Megaphone,
  Menu,
  MinusCircle,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { brandingConfig } from '../../config/branding'
import type { AdminPermission } from '../../features/admin/auth/types'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'
import { cn } from '../../lib/utils'
import { BrandLogo } from '../data-display/BrandLogo'

interface NavItem {
  to: string
  label: string
  icon: typeof LayoutDashboard
  permission?: AdminPermission
  mainAdminOnly?: boolean
  end?: boolean
}

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    to: '/admin',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/admin/edition',
    label: 'Edition Settings',
    icon: Settings,
    mainAdminOnly: true,
  },
  {
    to: '/admin/departments',
    label: 'Departments',
    icon: Building2,
    permission: 'departments:read',
    mainAdminOnly: true,
  },
  {
    to: '/admin/programs',
    label: 'Programs',
    icon: CalendarDays,
    permission: 'events:read',
  },
  {
    to: '/admin/results',
    label: 'Results',
    icon: Medal,
    permission: 'results:read',
  },
  {
    to: '/admin/penalties',
    label: 'Department Penalties',
    icon: MinusCircle,
    permission: 'penalties:read',
    mainAdminOnly: true,
  },
  {
    to: '/admin/timetable',
    label: 'Schedule',
    icon: Calendar,
    permission: 'schedule:read',
    mainAdminOnly: true,
  },
  {
    to: '/admin/announcements',
    label: 'Announcements',
    icon: Megaphone,
    permission: 'announcements:read',
    mainAdminOnly: true,
  },
  {
    to: '/admin/templates',
    label: 'Result Templates',
    icon: ImageIcon,
    permission: 'templates:read',
    mainAdminOnly: true,
  },
  {
    to: '/admin/sub-admins',
    label: 'Sub-Admins',
    icon: ShieldCheck,
    mainAdminOnly: true,
  },
]

function getBreadcrumbs(pathname: string): { label: string; to?: string }[] {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length <= 1) return [{ label: 'Dashboard' }]

  const crumbs: { label: string; to?: string }[] = [
    { label: 'Dashboard', to: '/admin' },
  ]

  let current = '/admin'
  for (let i = 1; i < segments.length; i++) {
    const seg = segments[i]
    current += `/${seg}`
    const isLast = i === segments.length - 1
    const labelMap: Record<string, string> = {
      edition: 'Edition Settings',
      departments: 'Departments',
      programs: 'Programs',
      events: 'Programs',
      results: 'Results',
      history: 'History',
      penalties: 'Department Penalties',
      timetable: 'Schedule',
      schedule: 'Schedule',
      announcements: 'Announcements',
      templates: 'Result Templates',
      'sub-admins': 'Sub-Admins',
      settings: 'Edition Settings',
      new: 'New',
      entries: 'Entries',
    }
    const label = labelMap[seg] ?? decodeURIComponent(seg)
    crumbs.push(isLast ? { label } : { label, to: current })
  }

  return crumbs
}

export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()
  const { me, isMainAdmin, isDevPreview, hasPermission, logout } = useAdminAuth()

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [drawerOpen])

  const visibleNavItems = ADMIN_NAV_ITEMS.filter(
    (item) =>
      (!item.mainAdminOnly || isMainAdmin) &&
      (!item.permission || hasPermission(item.permission)),
  )

  const breadcrumbs = getBreadcrumbs(location.pathname)
  const pageTitle = breadcrumbs[breadcrumbs.length - 1]?.label ?? 'Admin'

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center gap-2.5 border-b border-line pb-4">
          <BrandLogo
            src={brandingConfig.edition.logoPath}
            alt={brandingConfig.edition.logoAlt}
            fallbackLabel={brandingConfig.edition.name}
            className="h-9"
          />
          <span className="h-6 w-px bg-line" aria-hidden="true" />
          <BrandLogo
            src={brandingConfig.institution.logoPath}
            alt={brandingConfig.institution.logoAlt}
            fallbackLabel={brandingConfig.institution.shortName}
            className="h-8"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-ink">
              {brandingConfig.edition.name} Admin
            </p>
            <p className="truncate text-xs text-ink-soft">
              {brandingConfig.institution.shortName}
            </p>
          </div>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                    isActive
                      ? 'bg-ink text-cream'
                      : 'text-ink-soft hover:bg-cream hover:text-ink',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-line pt-4">
        <Link
          to="/"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-ink-soft hover:bg-cream hover:text-ink"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-cream text-ink">
      <a href="#admin-main" className="skip-link">
        Skip to admin content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-paper lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile admin navigation"
            className="relative z-10 h-full w-72 max-w-full overflow-y-auto border-r border-line bg-paper shadow-xl"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation drawer"
              className="absolute top-3 right-3 rounded-lg p-1.5 text-ink-soft hover:bg-cream hover:text-ink"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                className="rounded-xl border border-line bg-paper p-2 text-ink hover:bg-cream lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-ink sm:text-lg">
                  {pageTitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {me ? (
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-semibold text-ink">
                    {me.fullName ?? me.email}
                  </p>
                  <p className="text-[11px] text-ink-soft uppercase">
                    {me.role}
                  </p>
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-cream px-3 py-2 text-xs font-semibold text-ink transition hover:bg-line/50 sm:text-sm"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </header>

        <main id="admin-main" className="flex-1 p-4 sm:p-6 lg:p-8">
          {isDevPreview ? (
            <div
              role="status"
              className="mb-4 rounded-xl border border-amber/35 bg-amber/15 px-4 py-2 text-xs font-semibold text-ink"
            >
              Development Preview Mode — Signed in with local dev credentials.
              Backend API is not connected; sample data is read-only and changes
              are not persisted.
            </div>
          ) : null}

          {breadcrumbs.length > 1 ? (
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                  {idx > 0 ? (
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : null}
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-ink hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-semibold text-ink">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          ) : null}

          <Outlet />
        </main>
      </div>
    </div>
  )
}
