import { z } from 'zod'

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().trim().optional().default(''),
  VITE_SUPABASE_URL: z.string().trim().optional().default(''),
  VITE_SUPABASE_ANON_KEY: z.string().trim().optional().default(''),
  VITE_USE_DEV_FIXTURES: z
    .enum(['true', 'false', ''])
    .optional()
    .default('false')
    .transform((value) => value === 'true'),
})

const parsed = envSchema.safeParse(import.meta.env)

export const env = parsed.success
  ? parsed.data
  : {
      VITE_API_BASE_URL: '',
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_ANON_KEY: '',
      VITE_USE_DEV_FIXTURES: false,
    }

export const isApiConfigured = env.VITE_API_BASE_URL.length > 0
export const isSupabaseConfigured =
  env.VITE_SUPABASE_URL.length > 0 && env.VITE_SUPABASE_ANON_KEY.length > 0
