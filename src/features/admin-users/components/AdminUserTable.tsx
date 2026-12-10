import { Shield, UserCheck, UserX } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { UserAvatar } from '@/components/ui/UserAvatar'
import type { AdminUser, UserRole } from '@/types/adminUser'

export interface AdminUserTableProps {
  users: AdminUser[]
  currentUserId?: number
  onRequestRoleChange: (user: AdminUser, nextRole: UserRole) => void
  onRequestStatusChange: (user: AdminUser, nextIsActive: boolean) => void
  isMutating?: boolean
}

function formatDateTime(value: string | null): string {
  if (!value) {
    return 'Belum pernah masuk'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function AdminUserTable({
  users,
  currentUserId,
  onRequestRoleChange,
  onRequestStatusChange,
  isMutating = false,
}: AdminUserTableProps) {
  return (
    <>
      <div className="hidden lg:block bg-surface rounded-xl border border-border shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-subtle text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              <th scope="col" className="px-4 py-3">
                Pengguna
              </th>
              <th scope="col" className="px-4 py-3">
                Peran
              </th>
              <th scope="col" className="px-4 py-3">
                Status
              </th>
              <th scope="col" className="px-4 py-3">
                Masuk Terakhir
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle text-sm">
            {users.map((targetUser) => {
              const role = targetUser.roles[0] === 'admin' ? 'admin' : 'member'
              const nextRole: UserRole = role === 'admin' ? 'member' : 'admin'
              const isSelf = currentUserId === targetUser.id

              return (
                <tr key={targetUser.id} className="hover:bg-surface-subtle/50 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={targetUser.name}
                        avatarUrl={targetUser.avatar_url}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground truncate">
                            {targetUser.name}
                          </span>
                          {isSelf && (
                            <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-surface-subtle text-foreground-muted border border-border">
                              Anda
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-foreground-muted truncate">{targetUser.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={role}>{role}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={targetUser.is_active ? 'active' : 'inactive'}>
                      {targetUser.is_active ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-foreground-muted">
                    {formatDateTime(targetUser.last_login_at)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={isSelf || isMutating}
                        onClick={() => onRequestRoleChange(targetUser, nextRole)}
                        title={
                          isSelf
                            ? 'Anda tidak dapat mengubah peran akun sendiri'
                            : `Ubah peran ${targetUser.name} menjadi ${nextRole}`
                        }
                        aria-label={`Ubah peran ${targetUser.name} menjadi ${nextRole}`}
                      >
                        <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{role === 'admin' ? 'Jadikan Member' : 'Jadikan Admin'}</span>
                      </Button>

                      <Button
                        type="button"
                        variant={targetUser.is_active ? 'danger' : 'secondary'}
                        size="sm"
                        disabled={isSelf || isMutating}
                        onClick={() => onRequestStatusChange(targetUser, !targetUser.is_active)}
                        title={
                          isSelf
                            ? 'Anda tidak dapat menonaktifkan akun sendiri'
                            : targetUser.is_active
                              ? `Nonaktifkan akun ${targetUser.name}`
                              : `Aktifkan kembali akun ${targetUser.name}`
                        }
                        aria-label={
                          targetUser.is_active
                            ? `Nonaktifkan ${targetUser.name}`
                            : `Aktifkan ${targetUser.name}`
                        }
                      >
                        {targetUser.is_active ? (
                          <>
                            <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Nonaktifkan</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Aktifkan</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="lg:hidden space-y-3" aria-label="Daftar pengguna seluler">
        {users.map((targetUser) => {
          const role = targetUser.roles[0] === 'admin' ? 'admin' : 'member'
          const nextRole: UserRole = role === 'admin' ? 'member' : 'admin'
          const isSelf = currentUserId === targetUser.id

          return (
            <div
              key={targetUser.id}
              className="bg-surface rounded-xl border border-border p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar name={targetUser.name} avatarUrl={targetUser.avatar_url} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm text-foreground truncate">
                        {targetUser.name}
                      </span>
                      {isSelf && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface-subtle text-foreground-muted border border-border">
                          Anda
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-foreground-muted truncate">{targetUser.email}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <Badge variant={role}>{role}</Badge>
                  <Badge variant={targetUser.is_active ? 'active' : 'inactive'}>
                    {targetUser.is_active ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>
              </div>

              <div className="text-xs text-foreground-muted pt-2 border-t border-border-subtle">
                Masuk terakhir: {formatDateTime(targetUser.last_login_at)}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isSelf || isMutating}
                  onClick={() => onRequestRoleChange(targetUser, nextRole)}
                >
                  <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{role === 'admin' ? 'Jadikan Member' : 'Jadikan Admin'}</span>
                </Button>
                <Button
                  type="button"
                  variant={targetUser.is_active ? 'danger' : 'secondary'}
                  size="sm"
                  disabled={isSelf || isMutating}
                  onClick={() => onRequestStatusChange(targetUser, !targetUser.is_active)}
                >
                  {targetUser.is_active ? (
                    <>
                      <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Nonaktifkan</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Aktifkan</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
