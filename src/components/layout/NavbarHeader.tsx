import { useEffect, useState, type RefObject } from 'react'
import { Link } from '@tanstack/react-router'
import { CheckSquare, LogIn, LogOut, Menu, UserPlus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { UserAvatar } from '@/components/ui/UserAvatar'
import { NotificationDropdown } from '@/features/notifications/components/NotificationDropdown'
import type { User } from '@/types/auth'
import { getPrimaryNavItems, isNavPathActive } from './navigationItems'

export interface NavbarHeaderProps {
  user: User | null
  token: string | null
  isAdmin: boolean
  currentPath: string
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
  currentPath,
  isDrawerOpen,
  drawerTriggerRef,
  profileTriggerRef,
  onOpenDrawer,
  onOpenProfile,
  onLogout,
}: NavbarHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 8)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const role = user?.roles?.[0] || 'member'
  const navItems = token
    ? getPrimaryNavItems(true, isAdmin)
    : getPrimaryNavItems(false, false).filter((item) => item.to === '/')
  const isLoginActive = isNavPathActive(currentPath, '/login')
  const isRegisterActive = isNavPathActive(currentPath, '/register')

  return (
    <header
      data-scrolled={isScrolled ? 'true' : 'false'}
      className="sticky top-2.5 sm:top-3.5 mt-2.5 sm:mt-3.5 z-40 px-2.5 sm:px-5 lg:px-4 xl:px-8 pointer-events-none"
    >
      <div
        data-floating-bar="true"
        className={`pointer-events-auto max-w-7xl mx-auto h-14 sm:h-16 px-2.5 sm:px-4 rounded-2xl border transition-[background-color,box-shadow,border-color] duration-200 flex items-center justify-between gap-2 sm:gap-3 min-w-0 ${
          isScrolled
            ? 'bg-surface/92 dark:bg-surface/88 backdrop-blur-xl border-border dark:border-white/15 ring-1 ring-black/5 dark:ring-white/10 shadow-[0_14px_32px_-8px_rgba(15,23,42,0.22)] dark:shadow-[0_18px_40px_-8px_rgba(0,0,0,0.75)]'
            : 'bg-surface/80 dark:bg-surface/75 backdrop-blur-lg border-border/85 dark:border-white/12 ring-1 ring-black/5 dark:ring-white/5 shadow-[0_8px_24px_-6px_rgba(15,23,42,0.14)] dark:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.55)]'
        }`}
      >
        <Link
          to="/"
          className="flex items-center gap-2 sm:gap-3 group rounded-lg shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-xs group-hover:bg-primary-hover transition-colors">
            <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </div>
          <span className="font-bold text-sm sm:text-lg tracking-tight text-foreground whitespace-nowrap">
            Task Management
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-1.5 xl:gap-3 text-sm font-medium min-w-0"
        >
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = isNavPathActive(currentPath, item.to)

            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors py-1.5 px-2 xl:px-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'bg-primary/10 text-primary-accent font-semibold'
                    : 'text-foreground-muted hover:text-foreground hover:bg-surface-subtle'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            )
          })}

          <div className="h-4 w-px bg-border mx-0.5 xl:mx-1 shrink-0" />

          <ThemeToggle />

          {token && user ? (
            <div className="flex items-center gap-1.5 xl:gap-3 shrink-0">
              <NotificationDropdown />

              <button
                ref={profileTriggerRef}
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-2 hover:opacity-85 transition-opacity cursor-pointer text-left rounded-lg p-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title="Buka Pengaturan Profil & Keamanan"
                aria-label="Buka Pengaturan Profil & Keamanan"
              >
                <UserAvatar name={user.name} avatarUrl={user.avatar_url} size="sm" />
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-xs font-semibold text-foreground leading-tight max-w-[96px] xl:max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <Badge
                    variant={role === 'admin' ? 'admin' : 'member'}
                    className="text-[10px] px-1.5 py-0 mt-0.5 w-fit"
                  >
                    {role}
                  </Badge>
                </div>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg shrink-0 text-foreground-muted hover:text-rose-500 hover:bg-surface-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title="Keluar Akun"
                aria-label="Keluar Akun"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/login"
                aria-current={isLoginActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 whitespace-nowrap transition-colors py-1.5 px-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isLoginActive
                    ? 'bg-primary/10 text-primary-accent font-semibold'
                    : 'text-foreground-muted hover:text-foreground hover:bg-surface-subtle'
                }`}
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Masuk</span>
              </Link>
              <Link
                to="/register"
                aria-current={isRegisterActive ? 'page' : undefined}
                className="flex items-center gap-1.5 whitespace-nowrap text-primary-foreground bg-primary hover:bg-primary-hover transition-colors py-1.5 px-3 rounded-lg shadow-2xs font-medium text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Daftar</span>
              </Link>
            </div>
          )}
        </nav>

        <div className="flex lg:hidden items-center gap-1 sm:gap-2 shrink-0">
          {token && user && <NotificationDropdown />}
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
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
