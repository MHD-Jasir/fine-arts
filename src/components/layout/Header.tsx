import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { brandingConfig } from '../../config/branding'
import { cn } from '../../lib/utils'
import { BrandLogo } from '../data-display/BrandLogo'
import { Container } from './Container'

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/timetable', label: 'Timetable', end: false },
  { to: '/results', label: 'Results', end: false },
  { to: '/leaderboard/students', label: 'Student Leaderboard', end: false },
  { to: '/leaderboard/departments', label: 'Department Leaderboard', end: false },
  { to: '/announcements', label: 'Announcements', end: false },
  { to: '/downloads', label: 'Downloads', end: false },
] as const

interface HeaderProps {
  editionName?: string
  editionYear?: string
  institutionName?: string
}

export function Header({
  editionName = brandingConfig.edition.name,
  editionYear = brandingConfig.edition.year,
  institutionName = brandingConfig.institution.name,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-3 sm:h-18">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 pr-2 focus-visible:outline-2"
            aria-label={`${editionName} ${editionYear} — ${institutionName} Home`}
          >
            <BrandLogo
              src={brandingConfig.edition.logoPath}
              alt={brandingConfig.edition.logoAlt}
              fallbackLabel={editionName}
              className="h-9 sm:h-11"
            />
            <span className="h-7 w-px bg-line" aria-hidden="true" />
            <BrandLogo
              src={brandingConfig.institution.logoPath}
              alt={brandingConfig.institution.logoAlt}
              fallbackLabel={institutionName}
              className="h-8 sm:h-10"
            />
            <div className="hidden min-w-0 sm:block">
              <p className="truncate font-display text-sm font-bold leading-tight text-ink">
                {editionName}{' '}
                <span className="font-sans text-xs font-semibold text-coral">
                  {editionYear}
                </span>
              </p>
              <p className="truncate text-xs text-ink-soft">{institutionName}</p>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3.5 py-2 text-sm font-medium transition',
                    isActive
                      ? 'bg-ink text-cream'
                      : 'text-ink-soft hover:bg-cream hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="inline-flex items-center justify-center rounded-xl border border-line bg-paper p-2 text-ink hover:bg-cream md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-nav"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen ? (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            className="border-t border-line py-3 md:hidden"
          >
            <div className="mb-2 px-2 sm:hidden">
              <p className="font-display text-sm font-bold text-ink">
                {editionName} {editionYear}
              </p>
              <p className="text-xs text-ink-soft">{institutionName}</p>
            </div>
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'block rounded-xl px-3 py-2.5 text-sm font-medium transition',
                        isActive
                          ? 'bg-ink text-cream'
                          : 'text-ink-soft hover:bg-cream hover:text-ink',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </Container>
    </header>
  )
}
