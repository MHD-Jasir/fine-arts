import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Card } from '../../components/data-display/Card'

export function NotFoundPage() {
  return (
    <Card className="mx-auto my-8 max-w-lg py-12 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-coral">
        <Compass className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold tracking-widest text-coral uppercase">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        The festival page you requested may have moved or does not exist.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90"
        >
          Go to Home
        </Link>
        <Link
          to="/results"
          className="rounded-xl border border-line bg-cream px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-line/50"
        >
          Browse Results
        </Link>
      </div>
    </Card>
  )
}
