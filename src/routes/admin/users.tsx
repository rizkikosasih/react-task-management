import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ShieldAlert, Users, Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useAdminUsers } from '@/features/admin-users/hooks/useAdminUsers'
import { AdminUserFilters } from '@/features/admin-users/components/AdminUserFilters'
import { AdminUserTable } from '@/features/admin-users/components/AdminUserTable'
import {
  ConfirmUserActionModal,
  type PendingUserAction,
} from '@/features/admin-users/components/ConfirmUserActionModal'
import { Button } from '@/components/ui/Button'
import { Toast } from '@/components/feedback/Toast'
import { extractApiErrorMessage } from '@/utils/apiError'
import type { UserRole, UserStatusFilter } from '@/types/adminUser'

export const Route = createFileRoute('/admin/users')({
  component: AdminUsersPage,
})

export function AdminUsersPage() {
  const { token, user, isHydrated, isAdmin } = useAuthStore()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('')
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter | ''>('')
  const [page, setPage] = useState(1)
  const [pendingAction, setPendingAction] = useState<PendingUserAction | null>(null)

  useEffect(() => {
    if (!token) {
      navigate({ to: '/login' })
    }
  }, [token, navigate])

  const hasAdminAccess = Boolean(token && user && isAdmin())

  const { usersQuery, changeRoleMutation, changeStatusMutation } = useAdminUsers(
    {
      search: search.trim() || undefined,
      role: roleFilter || undefined,
      status: statusFilter || undefined,
      per_page: 10,
      page,
    },
    hasAdminAccess
  )

  if (!token) {
    return null
  }

  if (!user && !isHydrated) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3" aria-busy="true">
        <Loader2 className="w-7 h-7 text-primary animate-spin" aria-hidden="true" />
        <p className="text-sm text-foreground-muted">Memeriksa hak akses sesi...</p>
      </div>
    )
  }

  if (!isAdmin()) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto border border-rose-500/20">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-foreground">403 - Akses Ditolak</h1>
        <p className="text-sm text-foreground-muted">
          Halaman pengelolaan pengguna hanya dapat diakses oleh pengguna dengan peran Administrator.
        </p>
        <Link to="/projects">
          <Button variant="secondary">Kembali ke Katalog Proyek</Button>
        </Link>
      </div>
    )
  }

  const users = usersQuery.data?.data ?? []
  const meta = usersQuery.data?.meta

  function handleConfirmAction(action: PendingUserAction) {
    if (action.type === 'role') {
      changeRoleMutation.mutate(
        { userId: action.user.id, role: action.nextRole },
        {
          onSettled: () => setPendingAction(null),
        }
      )
      return
    }

    changeStatusMutation.mutate(
      { userId: action.user.id, isActive: action.nextIsActive },
      {
        onSettled: () => setPendingAction(null),
      }
    )
  }

  function handleResetFilters() {
    setSearch('')
    setRoleFilter('')
    setStatusFilter('')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Pengelolaan Pengguna
          </h1>
          <p className="text-sm text-foreground-muted">
            Kelola peran akses serta status aktif akun anggota ruang kerja
          </p>
        </div>
      </div>

      <AdminUserFilters
        search={search}
        role={roleFilter}
        status={statusFilter}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        onRoleChange={(value) => {
          setRoleFilter(value)
          setPage(1)
        }}
        onStatusChange={(value) => {
          setStatusFilter(value)
          setPage(1)
        }}
        onReset={handleResetFilters}
      />

      {usersQuery.isError && (
        <div className="space-y-3">
          <Toast
            type="error"
            message={extractApiErrorMessage(usersQuery.error, 'Gagal memuat daftar pengguna.')}
          />
          <Button type="button" variant="secondary" size="sm" onClick={() => usersQuery.refetch()}>
            Coba Muat Ulang
          </Button>
        </div>
      )}

      {usersQuery.isLoading ? (
        <div
          className="bg-surface rounded-xl border border-border p-6 space-y-4 animate-pulse"
          aria-busy="true"
          aria-label="Memuat daftar pengguna"
        >
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-surface-subtle" />
                <div className="space-y-1.5">
                  <div className="h-4 w-36 bg-surface-subtle rounded" />
                  <div className="h-3 w-48 bg-surface-subtle rounded" />
                </div>
              </div>
              <div className="h-6 w-20 bg-surface-subtle rounded-full" />
            </div>
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="py-16 text-center border-2 border-dashed border-border rounded-xl space-y-3">
          <div className="w-12 h-12 rounded-full bg-surface-subtle text-foreground-muted flex items-center justify-center mx-auto border border-border">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-semibold text-foreground">Tidak ada pengguna ditemukan</h2>
          <p className="text-sm text-foreground-muted max-w-sm mx-auto">
            {search || roleFilter || statusFilter
              ? 'Tidak ada akun yang cocok dengan filter atau pencarian saat ini.'
              : 'Belum ada pengguna terdaftar pada sistem.'}
          </p>
        </div>
      ) : (
        <AdminUserTable
          users={users}
          currentUserId={user?.id}
          onRequestRoleChange={(targetUser, nextRole) =>
            setPendingAction({ user: targetUser, type: 'role', nextRole })
          }
          onRequestStatusChange={(targetUser, nextIsActive) =>
            setPendingAction({ user: targetUser, type: 'status', nextIsActive })
          }
          isMutating={changeRoleMutation.isPending || changeStatusMutation.isPending}
        />
      )}

      {meta && (meta.last_page ?? 1) > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-border text-sm">
          <span className="text-foreground-muted">
            Halaman {meta.current_page} dari {meta.last_page} ({meta.total} pengguna)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Sebelumnya
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page >= (meta.last_page ?? 1)}
              onClick={() => setPage((p) => p + 1)}
            >
              Selanjutnya
            </Button>
          </div>
        </div>
      )}

      <ConfirmUserActionModal
        action={pendingAction}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirmAction}
        isLoading={changeRoleMutation.isPending || changeStatusMutation.isPending}
      />
    </div>
  )
}
