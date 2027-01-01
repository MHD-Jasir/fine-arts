export type EventClassification = 'individual' | 'group'
export type StageType = 'onstage' | 'offstage'

export interface PublicResultSummary {
  eventId: string
  eventName: string
  classification: EventClassification
  stageType: StageType
  category: string
  status: 'published'
  publishedAt: string
}

export interface ResultsFilterParams {
  search?: string
  category?: string
  stageType?: StageType | ''
  classification?: EventClassification | ''
  department?: string
  student?: string
}

export interface WinnerStudentLink {
  studentId: string
  name: string
  departmentName?: string
  year?: string
}

export interface ResultWinnerEntry {
  entryId: string
  departmentName: string
  teamName?: string
  points?: number
  students: WinnerStudentLink[]
}

export interface ResultPositionGroup {
  position: 1 | 2 | 3
  label: string
  notAwarded?: boolean
  winners: ResultWinnerEntry[]
}

import type { PosterTemplateLayout } from '../../admin/templates/types'

export interface PublicEventResultDetail {
  eventId: string
  eventName: string
  classification: EventClassification
  stageType: StageType
  category: string
  date?: string
  venue?: string
  pdfUrl?: string
  notAwarded?: boolean
  status: 'published' | 'recalled'
  publishedAt?: string
  recalledMessage?: string
  positions: ResultPositionGroup[]
  poster?: {
    available: boolean
    templateId?: string
    downloadUrl?: string
    festivalDate?: string
    template?: {
      imageUrl: string
      width: number
      height: number
      layout: PosterTemplateLayout
    }
  }
}
