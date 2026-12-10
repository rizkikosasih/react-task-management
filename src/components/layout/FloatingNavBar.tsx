import { Link } from '@tanstack/react-router'
import { getPrimaryNavItems, isNavPathActive } from './navigationItems'

export interface FloatingNavBarProps {
  token: string | null
  isAdmin: boolean
  currentPath: string
  isHidden?: boolean
}

export function FloatingNavBar({
  token,
  isAdmin,
  currentPath,
  isHidden = false,
}: FloatingNavBarProps) {
  if (isHidden) {
    return null
  }

  const navItems = getPrimaryNavItems(Boolean(token), isAdmin)

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden pointer-events-none px-2.5 sm:px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Navigasi mengambang"
        className="pointer-events-auto mx-auto w-fit max-w-full rounded-full border border-border/90 dark:border-white/15 ring-1 ring-black/5 dark:ring-white/10 bg-surface/85 dark:bg-surface/80 backdrop-blur-xl shadow-[0_14px_34px_-6px_rgba(15,23,42,0.28)] dark:shadow-[0_18px_42px_-6px_rgba(0,0,0,0.8)] px-1.5 sm:px-2 py-1.5 flex items-center gap-0.5 sm:gap-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = isNavPathActive(currentPath, item.to)

          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] min-w-[58px] sm:min-w-[78px] px-2 sm:px-4 py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/30 font-semibold'
                  : 'text-foreground-muted hover:text-foreground hover:bg-surface-subtle/80'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
