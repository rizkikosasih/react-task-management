import { useId, useRef, type RefObject } from 'react'
import { Link } from '@tanstack/react-router'
import {
  CheckSquare,
  FolderGit2,
  LayoutDashboard,
  LogIn,
  LogOut,
  User as UserIcon,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { UserAvatar } from '@/components/ui/UserAvatar'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import type { User } from '@/types/auth'

export interface MobileNavDrawerProps {
  isOpen: boolean
  onClose: () => void
  triggerRef: RefObject<HTMLElement | null>
  user: User | null
  token: string | null
  isAdmin: boolean
  onOpenProfile: () => void
  onLogout: () => void
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  triggerRef,
  user,
  token,
  isAdmin,
  onOpenProfile,
  onLogout,
}: MobileNavDrawerProps) {
  const titleId = useId()
  const drawerRef = useRef<HTMLDivElement | null>(null)

  useFocusTrap(isOpen, drawerRef, onClose, triggerRef)

  if (!isOpen) {
    return null
  }

  const role = user?.roles?.[0] || 'member'

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="fixed inset-y-0 right-0 w-72 max-w-[80vw] bg-surface border-l border-border shadow-2xl z-50 flex flex-col justify-between p-6 overflow-y-auto transform transition-transform animate-in slide-in-from-right duration-200 focus:outline-none"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <span id={titleId} className="font-bold text-base tracking-tight text-foreground">
              Menu Navigasi
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-md text-foreground-muted hover:text-foreground hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              title="Tutup Menu"
              aria-label="Tutup Menu"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Navigasi seluler" className="space-y-1 text-sm font-medium">
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <LayoutDashboard className="w-4 h-4 text-foreground-muted" aria-hidden="true" />
              <span>Beranda</span>
            </Link>

            {token && (
              <>
                <Link
                  to="/projects"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <FolderGit2 className="w-4 h-4 text-foreground-muted" aria-hidden="true" />
                  <span>Proyek</span>
                </Link>
                <Link
                  to="/dashboard"
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <CheckSquare className="w-4 h-4 text-foreground-muted" aria-hidden="true" />
                  <span>Dasbor</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin/users"
                    onClick={onClose}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Users className="w-4 h-4 text-foreground-muted" aria-hidden="true" />
                    <span>Pengguna</span>
                  </Link>
                )}
              </>
            )}
          </nav>
        </div>

        <div className="pt-6 border-t border-border space-y-4">
          {token && user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 px-2">
                <UserAvatar name={user.name} avatarUrl={user.avatar_url} size="md" />
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-sm font-semibold text-foreground truncate">
                    {user.name}
                  </span>
                  <span className="text-xs text-foreground-muted truncate">{user.email}</span>
                  <Badge
                    variant={role === 'admin' ? 'admin' : 'member'}
                    className="text-[10px] w-fit mt-1"
                  >
                    {role}
                  </Badge>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose()
                  onOpenProfile()
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-subtle rounded-lg transition-colors border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <UserIcon className="w-4 h-4" aria-hidden="true" />
                <span>Pengaturan Profil & Keamanan</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors border border-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Keluar Akun</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={onClose}
                className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-border text-foreground hover:bg-surface-subtle text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Masuk</span>
              </Link>
              <Link
                to="/register"
                onClick={onClose}
                className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Daftar</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
