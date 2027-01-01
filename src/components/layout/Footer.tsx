import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { brandingConfig } from '../../config/branding'
import { BrandLogo } from '../data-display/BrandLogo'
import { Container } from './Container'

interface FooterProps {
  editionName?: string
  editionYear?: string
  institutionName?: string
}

export function Footer({
  editionName = brandingConfig.edition.name,
  editionYear = brandingConfig.edition.year,
  institutionName = brandingConfig.institution.name,
}: FooterProps) {
  return (
    <footer className="mt-16 border-t border-line bg-paper py-10">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <BrandLogo
                src={brandingConfig.edition.logoPath}
                alt={brandingConfig.edition.logoAlt}
                fallbackLabel={editionName}
                className="h-10"
              />
              <span className="h-7 w-px bg-line" aria-hidden="true" />
              <BrandLogo
                src={brandingConfig.institution.logoPath}
                alt={brandingConfig.institution.logoAlt}
                fallbackLabel={institutionName}
                className="h-10"
              />
            </div>
            <div>
              <p className="font-display text-base font-bold text-ink">
                {editionName} {editionYear} · {institutionName}
              </p>
              <p className="text-xs text-ink-soft">
                {brandingConfig.edition.tagline}
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:flex sm:flex-wrap sm:gap-6"
          >
            <Link to="/" className="text-ink-soft hover:text-ink">
              Home
            </Link>
            <Link to="/schedule" className="text-ink-soft hover:text-ink">
              Schedule
            </Link>
            <Link to="/results" className="text-ink-soft hover:text-ink">
              Results
            </Link>
            <Link to="/leaderboard" className="text-ink-soft hover:text-ink">
              Leaderboard
            </Link>
            <Link to="/announcements" className="text-ink-soft hover:text-ink">
              Announcements
            </Link>
            <Link to="/downloads" className="text-ink-soft hover:text-ink">
              Downloads
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-xs text-ink-soft">
          <p>
            © {editionYear} {brandingConfig.institution.copyrightHolder}. All
            rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <span>
              Read-only public festival portal · Edition: {editionName} (
              {editionYear})
            </span>
            <Link
              to="/admin/login"
              aria-label="Administrator Sign In"
              title="Administrator Sign In"
              className="inline-flex items-center justify-center rounded-lg p-1.5 text-ink-soft/60 transition hover:bg-cream hover:text-ink"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  )
}
