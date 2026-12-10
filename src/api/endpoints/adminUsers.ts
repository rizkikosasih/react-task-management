import { apiClient } from '@/api/client'
import type { ApiResponse } from '@/types/api'
import type {
  AdminUser,
  ChangeUserRolePayload,
  ChangeUserStatusPayload,
  FetchAdminUsersParams,
} from '@/types/adminUser'

export async function fetchAdminUsersApi(
  params?: FetchAdminUsersParams
): Promise<ApiResponse<AdminUser[]>> {
  const response = await apiClient.get<ApiResponse<AdminUser[]>>('/admin/users', { params })
  return response.data
}

export async function changeUserRoleApi(
  userId: number,
  payload: ChangeUserRolePayload
): Promise<ApiResponse<AdminUser>> {
  const response = await apiClient.patch<ApiResponse<AdminUser>>(
    `/admin/users/${userId}/role`,
    payload
  )
  return response.data
}

export async function changeUserStatusApi(
  userId: number,
  payload: ChangeUserStatusPayload
): Promise<ApiResponse<AdminUser>> {
  const response = await apiClient.patch<ApiResponse<AdminUser>>(
    `/admin/users/${userId}/status`,
    payload
  )
  return response.data
}
