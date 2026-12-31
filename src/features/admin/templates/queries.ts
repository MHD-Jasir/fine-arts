import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  activateTemplate,
  adminTemplateKeys,
  fetchAdminTemplates,
  registerTemplateAsset,
  updateTemplateLayout,
} from './api'
import type { PosterTemplateLayout, RegisterTemplatePayload } from './types'

export function useAdminTemplates() {
  return useQuery({
    queryKey: adminTemplateKeys.all,
    queryFn: fetchAdminTemplates,
  })
}

export function useRegisterTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: RegisterTemplatePayload) =>
      registerTemplateAsset(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all })
    },
  })
}

export function useUpdateTemplateLayout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      templateId,
      layout,
    }: {
      templateId: string
      layout: PosterTemplateLayout
    }) => updateTemplateLayout(templateId, layout),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all })
      void queryClient.invalidateQueries({
        queryKey: adminTemplateKeys.activePublic,
      })
    },
  })
}

export function useActivateTemplate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (templateId: string) => activateTemplate(templateId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all })
      void queryClient.invalidateQueries({
        queryKey: adminTemplateKeys.activePublic,
      })
    },
  })
}
