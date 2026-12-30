import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  adminDepartmentKeys,
  createAdminDepartment,
  fetchAdminDepartments,
  setAdminDepartmentStatus,
  updateAdminDepartment,
} from './api'
import type { DepartmentPayload } from './types'

export function useAdminDepartments() {
  return useQuery({
    queryKey: adminDepartmentKeys.all,
    queryFn: fetchAdminDepartments,
  })
}

export function useCreateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: DepartmentPayload) => createAdminDepartment(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminDepartmentKeys.all })
    },
  })
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      departmentId,
      payload,
    }: {
      departmentId: string
      payload: DepartmentPayload
    }) => updateAdminDepartment(departmentId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminDepartmentKeys.all })
    },
  })
}

export function useSetDepartmentStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      departmentId,
      active,
    }: {
      departmentId: string
      active: boolean
    }) => setAdminDepartmentStatus(departmentId, active),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminDepartmentKeys.all })
    },
  })
}
