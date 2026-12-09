import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from '@/api/endpoints/notifications'
import { useToastStore } from '@/stores/toastStore'
import { extractApiErrorMessage } from '@/utils/apiError'

export function useNotifications(unreadOnly = false, enabled = true) {
  const queryClient = useQueryClient()

  const notificationsQuery = useInfiniteQuery({
    queryKey: ['notifications', { unreadOnly }],
    queryFn: ({ pageParam }) =>
      fetchNotificationsApi({
        unread_only: unreadOnly,
        per_page: 15,
        cursor: pageParam ?? undefined,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.meta?.has_next_page && lastPage.meta?.next_cursor
        ? lastPage.meta.next_cursor
        : undefined,
    enabled,
  })

  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) => markNotificationReadApi(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
    onError: (err) => {
      useToastStore.getState().showToast({
        type: 'error',
        message: extractApiErrorMessage(err, 'Gagal menandai notifikasi sebagai dibaca.'),
      })
    },
  })

  const markAllAsReadMutation = useMutation({
    mutationFn: () => markAllNotificationsReadApi(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      useToastStore.getState().showToast({
        type: 'success',
        message: 'Semua notifikasi ditandai sudah dibaca.',
      })
    },
    onError: (err) => {
      useToastStore.getState().showToast({
        type: 'error',
        message: extractApiErrorMessage(err, 'Gagal menandai seluruh notifikasi sebagai dibaca.'),
      })
    },
  })

  const notifications = notificationsQuery.data?.pages.flatMap((page) => page.data) ?? []
  const unreadCount = notificationsQuery.data?.pages[0]?.meta?.unread_count ?? 0

  return {
    notificationsQuery,
    notifications,
    unreadCount,
    markAsReadMutation,
    markAllAsReadMutation,
  }
}
