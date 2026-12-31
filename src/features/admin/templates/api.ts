import { isApiConfigured } from '../../../config/env'
import { apiRequest } from '../../../lib/api-client'
import { isDevPreviewSessionActive } from '../auth/dev-preview'
import { devAdminTemplates } from '../dev-fixtures-v3'
import type {
  PosterTemplateLayout,
  RegisterTemplatePayload,
  ResultTemplate,
  SignedTemplateUploadResponse,
} from './types'

export const adminTemplateKeys = {
  all: ['admin', 'templates'] as const,
  activePublic: ['public', 'activeTemplate'] as const,
}

export async function fetchAdminTemplates(): Promise<ResultTemplate[]> {
  if (!isApiConfigured && isDevPreviewSessionActive()) {
    return devAdminTemplates
  }
  return apiRequest<ResultTemplate[]>('/admin/templates')
}

export async function requestTemplateUploadUrl(
  fileName: string,
  contentType: string,
): Promise<SignedTemplateUploadResponse> {
  return apiRequest<SignedTemplateUploadResponse>(
    '/admin/templates/upload-url',
    {
      method: 'POST',
      body: { fileName, contentType },
    },
  )
}

export async function uploadFileToSignedUrl(
  uploadUrl: string,
  file: File,
): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  })
  if (!response.ok) {
    throw new Error(`Template upload failed with status ${response.status}`)
  }
}

export async function registerTemplateAsset(
  payload: RegisterTemplatePayload,
): Promise<ResultTemplate> {
  return apiRequest<ResultTemplate>('/admin/templates', {
    method: 'POST',
    body: payload,
  })
}

export async function updateTemplateLayout(
  templateId: string,
  layout: PosterTemplateLayout,
): Promise<ResultTemplate> {
  return apiRequest<ResultTemplate>(
    `/admin/templates/${encodeURIComponent(templateId)}/layout`,
    {
      method: 'PATCH',
      body: { layout },
    },
  )
}

export async function activateTemplate(
  templateId: string,
): Promise<ResultTemplate> {
  return apiRequest<ResultTemplate>(
    `/admin/templates/${encodeURIComponent(templateId)}/activate`,
    { method: 'POST' },
  )
}
