import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  adminSubAdminKeys,
  createSubAdmin,
  deleteSubAdmin,
  fetchSubAdmins,
  setSubAdminStatus,
} from './api'
import type { CreateSubAdminPayload } from './types'

export function useSubAdmins() {
  return useQuery({
    queryKey: adminSubAdminKeys.all,
    queryFn: fetchSubAdmins,
  })
}

export function useCreateSubAdmin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateSubAdminPayload) => createSubAdmin(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminSubAdminKeys.all })
    },
  })
}

export function useSetSubAdminStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      subAdminId,
      active,
    }: {
      subAdminId: string
      active: boolean
    }) => setSubAdminStatus(subAdminId, active),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminSubAdminKeys.all })
    },
  })
}

export function useDeleteSubAdmin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (subAdminId: string) => deleteSubAdmin(subAdminId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminSubAdminKeys.all })
    },
  })
}
