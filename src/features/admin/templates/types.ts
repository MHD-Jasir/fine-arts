export type PosterTextAlign = 'left' | 'center' | 'right'

export interface PosterTextFieldConfig {
  key: 'eventTitle' | 'positionLabels' | 'winnerNames' | 'festivalDate'
  label: string
  enabled: boolean
  x: number
  y: number
  maxWidth: number
  fontFamily: string
  fontSize: number
  fontWeight: '400' | '600' | '700'
  align: PosterTextAlign
  lineHeight: number
  color: string
}

export interface PosterTemplateLayout {
  fields: PosterTextFieldConfig[]
}

export interface ResultTemplate {
  templateId: string
  name: string
  imageUrl: string
  width: number
  height: number
  active: boolean
  layout: PosterTemplateLayout
  updatedAt?: string
}

export interface SignedTemplateUploadResponse {
  uploadUrl: string
  storagePath: string
}

export interface RegisterTemplatePayload {
  name: string
  storagePath: string
  width: number
  height: number
  layout: PosterTemplateLayout
}
