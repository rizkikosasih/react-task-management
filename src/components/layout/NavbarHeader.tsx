import type { RefObject } from 'react'
import { Link } from '@tanstack/react-router'
import {
  CheckSquare,
  FolderGit2,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  UserPlus,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { UserAvatar } from '@/components/ui/UserAvatar'
import { NotificationDropdown } from '@/features/notifications/components/NotificationDropdown'
import type { User } from '@/types/auth'

export interface NavbarHeaderProps {
  user: User | null
  token: string | null
  isAdmin: boolean
  isDrawerOpen: boolean
  drawerTriggerRef: RefObject<HTMLButtonElement | null>
  profileTriggerRef: RefObject<HTMLButtonElement | null>
  onOpenDrawer: () => void
  onOpenProfile: () => void
  onLogout: () => void
}

export function NavbarHeader({
  user,
  token,
  isAdmin,
  isDrawerOpen,
  drawerTriggerRef,
  profileTriggerRef,
  onOpenDrawer,
  onOpenProfile,
  onLogout,
}: NavbarHeaderProps) {
  const role = user?.roles?.[0] || 'member'

  return (
    <header className="border-b border-border bg-surface sticky top-0 z-40 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-3 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-xs group-hover:bg-primary-hover transition-colors">
            <CheckSquare className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="font-bold text-lg tracking-tight text-foreground">Task Management</span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-4 text-sm font-medium"
        >
          <Link
            to="/"
            className="flex items-center gap-1.5 text-foreground-muted hover:text-primary transition-colors py-1 px-2 rounded-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
            <span>Beranda</span>
          </Link>

          {token && (
            <>
              <Link
                to="/projects"
                className="flex items-center gap-1.5 text-foreground-muted hover:text-primary transition-colors py-1 px-2 rounded-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <FolderGit2 className="w-4 h-4" aria-hidden="true" />
                <span>Proyek</span>
              </Link>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-foreground-muted hover:text-primary transition-colors py-1 px-2 rounded-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <CheckSquare className="w-4 h-4" aria-hidden="true" />
                <span>Dasbor</span>
              </Link>
              {isAdmin && (
                <Link
                  to="/admin/users"
                  className="flex items-center gap-1.5 text-foreground-muted hover:text-primary transition-colors py-1 px-2 rounded-md hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span>Pengguna</span>
                </Link>
              )}
            </>
          )}

          <div className="h-4 w-px bg-border mx-1" />

          <ThemeToggle />

          {token && user ? (
            <div className="flex items-center gap-3">
              <NotificationDropdown />

              <button
                ref={profileTriggerRef}
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-2 hover:opacity-85 transition-opacity cursor-pointer text-left rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title="Buka Pengaturan Profil & Keamanan"
                aria-label="Buka Pengaturan Profil & Keamanan"
              >
                <UserAvatar name={user.name} avatarUrl={user.avatar_url} size="sm" />
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold text-foreground leading-tight">
                    {user.name}
                  </span>
                  <Badge
                    variant={role === 'admin' ? 'admin' : 'member'}
                    className="text-[10px] px-1.5 py-0 mt-0.5"
                  >
                    {role}
                  </Badge>
                </div>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg text-foreground-muted hover:text-rose-500 hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title="Keluar Akun"
                aria-label="Keluar Akun"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-foreground-muted hover:text-primary transition-colors py-1.5 px-3 rounded-lg hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Masuk</span>
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1.5 text-primary-foreground bg-primary hover:bg-primary-hover transition-colors py-1.5 px-3 rounded-lg shadow-2xs font-medium text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Daftar</span>
              </Link>
            </div>
          )}
        </nav>

        <div className="flex md:hidden items-center gap-2">
          {token && user && <NotificationDropdown />}
          <ThemeToggle />
          <button
            ref={drawerTriggerRef}
            type="button"
            onClick={onOpenDrawer}
            className="p-2 rounded-lg text-foreground-muted hover:text-foreground hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            title="Buka Menu"
            aria-label="Buka Menu"
            aria-expanded={isDrawerOpen}
          >
            <Menu className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}
