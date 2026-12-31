import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, LogIn } from 'lucide-react'
import { z } from 'zod'
import { BrandLogo } from '../../components/data-display/BrandLogo'
import { Card } from '../../components/data-display/Card'
import { brandingConfig } from '../../config/branding'
import { isSupabaseConfigured } from '../../config/env'
import { signInWithEmailPassword } from '../../features/admin/auth/api'
import {
  DEV_PREVIEW_EMAIL,
  DEV_PREVIEW_PASSWORD,
  isDevPreviewAvailable,
  signInDevPreview,
} from '../../features/admin/auth/dev-preview'
import { useAdminAuth } from '../../features/admin/auth/useAdminAuth'

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginValues = z.infer<typeof loginSchema>

export function AdminLoginPage() {
  const location = useLocation()
  const { isAuthenticated, isSessionLoading } = useAdminAuth()
  const [authError, setAuthError] = useState<string | null>(null)

  const fromPath =
    (location.state as { from?: string } | null)?.from ?? '/admin'

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  if (!isSessionLoading && isAuthenticated) {
    return <Navigate to={fromPath} replace />
  }

  const onSubmit = async (values: LoginValues) => {
    setAuthError(null)
    if (isDevPreviewAvailable && signInDevPreview(values.email, values.password)) {
      return
    }
    try {
      await signInWithEmailPassword(values.email, values.password)
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Please verify your credentials.',
      )
    }
  }

  const fillDevCredentials = () => {
    setValue('email', DEV_PREVIEW_EMAIL)
    setValue('password', DEV_PREVIEW_PASSWORD)
    setAuthError(null)
  }

  return (
    <div className="festival-wash flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-2.5 shadow-xs">
            <BrandLogo
              src={brandingConfig.edition.logoPath}
              alt={brandingConfig.edition.logoAlt}
              fallbackLabel={brandingConfig.edition.name}
              className="h-10"
            />
            <span className="h-7 w-px bg-line" aria-hidden="true" />
            <BrandLogo
              src={brandingConfig.institution.logoPath}
              alt={brandingConfig.institution.logoAlt}
              fallbackLabel={brandingConfig.institution.shortName}
              className="h-9"
            />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">
              {brandingConfig.edition.name} {brandingConfig.edition.year} · Admin
            </h1>
            <p className="text-sm text-ink-soft">
              {brandingConfig.institution.name} Festival Management
            </p>
          </div>
        </div>

        <Card className="space-y-5">
          <div className="flex items-center gap-2 border-b border-line pb-3">
            <Lock className="h-4 w-4 text-coral" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink">
              Administrator Sign In
            </h2>
          </div>

          {isDevPreviewAvailable ? (
            <div className="space-y-2 rounded-xl border border-amber/35 bg-amber/12 p-3.5 text-xs text-ink">
              <p className="font-semibold">
                Development Preview Credentials (Local UI Inspection Only)
              </p>
              <p className="text-ink-soft">
                ID: <code>{DEV_PREVIEW_EMAIL}</code>
                <br />
                Password: <code>{DEV_PREVIEW_PASSWORD}</code>
              </p>
              <button
                type="button"
                onClick={fillDevCredentials}
                className="rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink hover:bg-cream"
              >
                Fill Dev Credentials
              </button>
            </div>
          ) : !isSupabaseConfigured ? (
            <div
              role="alert"
              className="rounded-xl border border-amber/35 bg-amber/10 p-3.5 text-sm text-ink"
            >
              <p className="font-semibold">Supabase Auth Not Configured</p>
              <p className="mt-1 text-xs text-ink-soft">
                Set <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> to enable administrator
                sign-in.
              </p>
            </div>
          ) : null}

          {authError ? (
            <div
              role="alert"
              className="rounded-xl border border-danger/25 bg-danger/10 p-3 text-sm text-danger"
            >
              {authError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
                placeholder="admin@mamocollege.org"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-danger">{errors.email.message}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-ink-soft"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
                className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-coral focus:outline-none"
              />
              {errors.password ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={(!isSupabaseConfigured && !isDevPreviewAvailable) || isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </Card>

        <p className="text-center text-xs text-ink-soft">
          Authorized festival staff only.{' '}
          <Link to="/" className="font-semibold text-coral hover:underline">
            Return to public website
          </Link>
        </p>
      </div>
    </div>
  )
}
