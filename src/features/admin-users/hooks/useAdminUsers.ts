import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  changeUserRoleApi,
  changeUserStatusApi,
  fetchAdminUsersApi,
} from '@/api/endpoints/adminUsers'
import { useToastStore } from '@/stores/toastStore'
import { extractApiErrorMessage } from '@/utils/apiError'
import type { FetchAdminUsersParams, UserRole } from '@/types/adminUser'

export function useAdminUsers(params: FetchAdminUsersParams, enabled = true) {
  const queryClient = useQueryClient()

  const usersQuery = useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => fetchAdminUsersApi(params),
    enabled,
  })

  const changeRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: UserRole }) =>
      changeUserRoleApi(userId, { role }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      useToastStore.getState().showToast({
        type: 'success',
        message: `Peran ${res.data.name} berhasil diubah menjadi ${res.data.roles[0] ?? 'member'}.`,
      })
    },
    onError: (err) => {
      useToastStore.getState().showToast({
        type: 'error',
        message: extractApiErrorMessage(err, 'Gagal mengubah peran pengguna.'),
      })
    },
  })

  const changeStatusMutation = useMutation({
    mutationFn: ({ userId, isActive }: { userId: number; isActive: boolean }) =>
      changeUserStatusApi(userId, { is_active: isActive }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      useToastStore.getState().showToast({
        type: 'success',
        message: res.data.is_active
          ? `Akun ${res.data.name} berhasil diaktifkan kembali.`
          : `Akun ${res.data.name} berhasil dinonaktifkan.`,
      })
    },
    onError: (err) => {
      useToastStore.getState().showToast({
        type: 'error',
        message: extractApiErrorMessage(err, 'Gagal mengubah status akun pengguna.'),
      })
    },
  })

  return {
    usersQuery,
    changeRoleMutation,
    changeStatusMutation,
  }
}
