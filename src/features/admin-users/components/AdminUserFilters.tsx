import { Search, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { UserRole, UserStatusFilter } from '@/types/adminUser'

export interface AdminUserFiltersProps {
  search: string
  role: UserRole | ''
  status: UserStatusFilter | ''
  onSearchChange: (value: string) => void
  onRoleChange: (value: UserRole | '') => void
  onStatusChange: (value: UserStatusFilter | '') => void
  onReset: () => void
}

export function AdminUserFilters({
  search,
  role,
  status,
  onSearchChange,
  onRoleChange,
  onStatusChange,
  onReset,
}: AdminUserFiltersProps) {
  const hasFilters = search.trim() !== '' || role !== '' || status !== ''

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
      <div className="relative flex-1 max-w-md">
        <Search
          className="w-4 h-4 text-foreground-muted absolute left-3 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          maxLength={100}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari nama atau alamat email..."
          aria-label="Cari pengguna berdasarkan nama atau email"
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-surface text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
        />
      </div>

      <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
        <select
          value={role}
          onChange={(e) => onRoleChange(e.target.value as UserRole | '')}
          aria-label="Filter peran pengguna"
          className="px-3 py-2 text-sm rounded-lg border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
        >
          <option value="">Semua Peran</option>
          <option value="admin">Admin</option>
          <option value="member">Member</option>
        </select>

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as UserStatusFilter | '')}
          aria-label="Filter status akun"
          className="px-3 py-2 text-sm rounded-lg border border-border bg-surface text-foreground focus:outline-none focus:ring-2 focus:ring-primary shadow-2xs"
        >
          <option value="">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>

        {hasFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Atur Ulang</span>
          </Button>
        )}
      </div>
    </div>
  )
}
