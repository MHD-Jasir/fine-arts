import { Outlet } from 'react-router-dom'
import { env } from '../../config/env'
import { useFestivalMeta } from '../../features/public/home/hooks'
import { Container } from './Container'
import { Footer } from './Footer'
import { Header } from './Header'
import { MobileBottomNav } from './MobileBottomNav'

export function PublicLayout() {
  const metaQuery = useFestivalMeta()
  const meta = metaQuery.data

  return (
    <div className="flex min-h-screen flex-col bg-cream pb-16 text-ink md:pb-0">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {env.VITE_USE_DEV_FIXTURES ? (
        <div
          role="status"
          className="border-b border-amber/35 bg-amber/15 px-4 py-1.5 text-center text-xs font-semibold text-ink"
        >
          Development Preview Mode — Displaying sample fixtures, not real festival data.
        </div>
      ) : null}

      <Header
        editionName={meta?.editionName}
        editionYear={meta?.editionYear}
        institutionName={meta?.institutionName}
      />

      <main id="main-content" className="flex-1">
        <Container className="py-6 sm:py-8">
          <Outlet />
        </Container>
      </main>

      <Footer
        editionName={meta?.editionName}
        editionYear={meta?.editionYear}
        institutionName={meta?.institutionName}
      />

      <MobileBottomNav />
    </div>
  )
}
