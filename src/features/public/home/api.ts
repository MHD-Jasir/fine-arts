import { brandingConfig } from '../../../config/branding'
import { env, isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { devMetaFixture } from '../dev-fixtures'
import type { FestivalMeta } from './types'

export const homeKeys = {
  meta: ['meta'] as const,
}

const fallbackConfigMeta: FestivalMeta = {
  editionId: brandingConfig.edition.id,
  editionName: brandingConfig.edition.name,
  editionYear: brandingConfig.edition.year,
  institutionName: brandingConfig.institution.name,
  dates: brandingConfig.edition.dates,
  tagline: brandingConfig.edition.tagline,
  description: brandingConfig.edition.description,
}

export async function fetchFestivalMeta(): Promise<FestivalMeta> {
  if (!isApiConfigured) {
    if (env.VITE_USE_DEV_FIXTURES) {
      return devMetaFixture
    }
    return fallbackConfigMeta
  }

  return apiRequest<FestivalMeta>('/meta')
}
