import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Bell, CheckCheck, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { Button } from '@/components/ui/Button'
import { extractApiErrorMessage } from '@/utils/apiError'
import type { AppNotification } from '@/types/notification'

function formatRelativeTimestamp(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function NotificationDropdown() {
  const { token, user } = useAuthStore()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const panelId = useId()

  const isEnabled = Boolean(token && user)
  const {
    notificationsQuery,
    notifications,
    unreadCount,
    markAsReadMutation,
    markAllAsReadMutation,
  } = useNotifications(unreadOnly, isEnabled)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    function handleMouseDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleMouseDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleMouseDown)
    }
  }, [isOpen])

  if (!isEnabled) {
    return null
  }

  function handleSelectNotification(item: AppNotification) {
    if (!item.is_read) {
      markAsReadMutation.mutate(item.id)
    }
    setIsOpen(false)
    if (item.data?.project_id) {
      navigate({
        to: '/projects/$projectId',
        params: { projectId: String(item.data.project_id) },
      })
    }
  }

  const badgeLabel = unreadCount > 99 ? '99+' : String(unreadCount)

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={unreadCount > 0 ? `Notifikasi (${unreadCount} belum dibaca)` : 'Notifikasi'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        aria-haspopup="true"
        className="relative p-2 rounded-lg text-foreground-muted hover:text-foreground hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Bell className="w-5 h-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center leading-none shadow-xs">
            {badgeLabel}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          id={panelId}
          role="region"
          aria-label="Daftar Notifikasi"
          className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-surface border border-border rounded-xl shadow-xl z-50 overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-border bg-surface-subtle flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">Notifikasi</h3>
              {unreadCount > 0 && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary-accent border border-primary/20">
                  {unreadCount} baru
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={unreadCount === 0 || markAllAsReadMutation.isPending}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary-accent hover:underline disabled:opacity-40 disabled:no-underline disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tandai semua dibaca</span>
            </button>
          </div>

          <div className="px-4 py-2 border-b border-border-subtle flex items-center gap-2 bg-surface">
            <button
              type="button"
              onClick={() => setUnreadOnly(false)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                !unreadOnly
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground-muted hover:text-foreground hover:bg-surface-subtle'
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly(true)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                unreadOnly
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground-muted hover:text-foreground hover:bg-surface-subtle'
              }`}
            >
              Belum Dibaca
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border-subtle">
            {notificationsQuery.isLoading ? (
              <div className="p-6 flex items-center justify-center gap-2 text-xs text-foreground-muted">
                <Loader2 className="w-4 h-4 animate-spin text-primary" aria-hidden="true" />
                <span>Memuat notifikasi...</span>
              </div>
            ) : notificationsQuery.isError ? (
              <div className="p-4 text-center space-y-2">
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {extractApiErrorMessage(notificationsQuery.error, 'Gagal memuat notifikasi.')}
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => notificationsQuery.refetch()}
                >
                  Coba Lagi
                </Button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-foreground-muted">
                {unreadOnly
                  ? 'Tidak ada notifikasi yang belum dibaca.'
                  : 'Belum ada notifikasi penugasan.'}
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNotification(item)}
                  className={`w-full text-left px-4 py-3 hover:bg-surface-subtle transition-colors flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                    item.is_read ? 'opacity-75' : 'bg-primary/5'
                  }`}
                >
                  <span
                    className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                      item.is_read ? 'bg-border' : 'bg-primary'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground truncate">
                        {item.data.title}
                      </span>
                      {!item.is_read && (
                        <span className="text-[10px] font-semibold text-primary-accent shrink-0">
                          Baru
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-foreground-muted leading-relaxed line-clamp-2">
                      {item.data.message}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-foreground-muted">
                      <span className="truncate font-medium">{item.data.project_name}</span>
                      <span className="shrink-0">{formatRelativeTimestamp(item.created_at)}</span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {notificationsQuery.hasNextPage && (
            <div className="p-2.5 border-t border-border bg-surface-subtle text-center">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full"
                isLoading={notificationsQuery.isFetchingNextPage}
                onClick={() => notificationsQuery.fetchNextPage()}
              >
                Muat lebih banyak
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
