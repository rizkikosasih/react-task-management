import { apiClient } from '@/api/client'
import type { ApiResponse } from '@/types/api'
import type {
  AppNotification,
  FetchNotificationsParams,
  MarkAllNotificationsReadData,
} from '@/types/notification'

export async function fetchNotificationsApi(
  params?: FetchNotificationsParams
): Promise<ApiResponse<AppNotification[]>> {
  const response = await apiClient.get<ApiResponse<AppNotification[]>>('/notifications', {
    params,
  })
  return response.data
}

export async function markNotificationReadApi(
  notificationId: string
): Promise<ApiResponse<AppNotification>> {
  const response = await apiClient.patch<ApiResponse<AppNotification>>(
    `/notifications/${notificationId}/read`
  )
  return response.data
}

export async function markAllNotificationsReadApi(): Promise<
  ApiResponse<MarkAllNotificationsReadData>
> {
  const response =
    await apiClient.patch<ApiResponse<MarkAllNotificationsReadData>>('/notifications/read-all')
  return response.data
}
