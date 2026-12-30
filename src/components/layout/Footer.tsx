import { Link } from 'react-router-dom'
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

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:flex sm:flex-wrap sm:gap-6">
            <Link to="/" className="text-ink-soft hover:text-ink">
              Home
            </Link>
            <Link to="/results" className="text-ink-soft hover:text-ink">
              Results
            </Link>
            <Link to="/leaderboard/departments" className="text-ink-soft hover:text-ink">
              Department Leaderboard
            </Link>
            <Link to="/leaderboard/students" className="text-ink-soft hover:text-ink">
              Individual Leaderboard
            </Link>
            <Link to="/schedule" className="text-ink-soft hover:text-ink">
              Schedule
            </Link>
            <Link to="/announcements" className="text-ink-soft hover:text-ink">
              Announcements
            </Link>
          </nav>
        </div>

        <div className="mt-8 border-t border-line pt-5 text-xs text-ink-soft sm:flex sm:items-center sm:justify-between">
          <p>
            © {editionYear} {brandingConfig.institution.copyrightHolder}. All rights reserved.
          </p>
          <p className="mt-1 sm:mt-0">
            Read-only public festival portal · Edition: {editionName} ({editionYear})
          </p>
        </div>
      </Container>
    </footer>
  )
}
