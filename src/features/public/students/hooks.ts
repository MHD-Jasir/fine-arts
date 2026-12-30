import { useQuery } from '@tanstack/react-query'
import { fetchPublicStudentProfile, studentKeys } from './api'

export function usePublicStudentProfile(studentId: string) {
  return useQuery({
    queryKey: studentKeys.detail(studentId),
    queryFn: () => fetchPublicStudentProfile(studentId),
    enabled: Boolean(studentId),
  })
}
