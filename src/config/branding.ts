export interface BrandingConfig {
  institution: {
    name: string
    shortName: string
    logoPath: string
    logoAlt: string
    copyrightHolder: string
  }
  edition: {
    id: string
    name: string
    year: string
    dates: string
    tagline: string
    description: string
    logoPath: string
    logoAlt: string
  }
  /**
   * Individual leaderboard filter display labels.
   * API filter keys remain stable across editions even if display spelling changes.
   */
  awardLabels: {
    overall: string
    sargapradipa: string
    kalapratibha: string
    kalathilakam: string
  }
  colors: {
    ink: string
    cream: string
    coral: string
    amber: string
    gold: string
    violet: string
    mask: string
    pine: string
  }
}

export const brandingConfig: BrandingConfig = {
  institution: {
    name: 'MAMO College',
    shortName: 'MAMO College',
    logoPath: '/assets/mamo-logo.png',
    logoAlt: 'MAMO College emblem',
    copyrightHolder: 'MAMO College Fine Arts Committee',
  },
  edition: {
    id: 'gulrang-2026',
    name: 'Gulrang',
    year: '2026',
    dates: 'Dates announced via schedule',
    tagline: 'Annual Fine Arts Festival',
    description:
      'Official public portal for published results, department and individual leaderboards, stage schedules, and festival announcements.',
    logoPath: '/assets/gulrang-logo.jpg',
    logoAlt: 'Gulrang Fine Arts Festival logo',
  },
  awardLabels: {
    overall: 'Overall',
    sargapradipa: 'Sargapradipa (Offstage)',
    kalapratibha: 'Kalapratibha (Onstage · Male)',
    kalathilakam: 'Kalathilakam (Onstage · Female)',
  },
  colors: {
    ink: '#1a1440',
    cream: '#fbf6ea',
    coral: '#d83a48',
    amber: '#e07a22',
    gold: '#d7a441',
    violet: '#6b2c8a',
    mask: '#2c5a9a',
    pine: '#1c7a4d',
  },
}
