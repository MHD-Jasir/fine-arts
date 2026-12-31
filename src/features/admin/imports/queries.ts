import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminEventKeys } from '../events/api'
import {
  adminImportKeys,
  confirmJsonImport,
  fetchImportHistory,
  validateJsonImport,
} from './api'
import type { ImportKind } from './types'

export function useImportHistory() {
  return useQuery({
    queryKey: adminImportKeys.history,
    queryFn: fetchImportHistory,
  })
}

export function useValidateJsonImport() {
  return useMutation({
    mutationFn: ({ file, kind }: { file: File; kind?: ImportKind }) =>
      validateJsonImport(file, kind),
  })
}

export function useConfirmJsonImport() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (validationId: string) => confirmJsonImport(validationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminImportKeys.history })
      void queryClient.invalidateQueries({ queryKey: adminEventKeys.all })
    },
  })
}
