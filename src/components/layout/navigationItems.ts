import type { LucideIcon } from 'lucide-react'
import { CheckSquare, FolderGit2, LayoutDashboard, LogIn, UserPlus, Users } from 'lucide-react'

export type PrimaryNavRoute =
  '/' | '/projects' | '/dashboard' | '/admin/users' | '/login' | '/register'

export interface PrimaryNavItem {
  to: PrimaryNavRoute
  label: string
  icon: LucideIcon
}

export function getPrimaryNavItems(isAuthenticated: boolean, isAdmin: boolean): PrimaryNavItem[] {
  if (!isAuthenticated) {
    return [
      { to: '/', label: 'Beranda', icon: LayoutDashboard },
      { to: '/login', label: 'Masuk', icon: LogIn },
      { to: '/register', label: 'Daftar', icon: UserPlus },
    ]
  }

  const items: PrimaryNavItem[] = [
    { to: '/', label: 'Beranda', icon: LayoutDashboard },
    { to: '/projects', label: 'Proyek', icon: FolderGit2 },
    { to: '/dashboard', label: 'Dasbor', icon: CheckSquare },
  ]

  if (isAdmin) {
    items.push({ to: '/admin/users', label: 'Pengguna', icon: Users })
  }

  return items
}

export function isNavPathActive(currentPath: string, targetPath: string): boolean {
  if (targetPath === '/') {
    return currentPath === '/'
  }

  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`)
}
