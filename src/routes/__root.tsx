import { createRootRoute, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'
import { Toast } from '@/components/feedback/Toast'
import { FloatingNavBar } from '@/components/layout/FloatingNavBar'
import { NavbarHeader } from '@/components/layout/NavbarHeader'
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer'
import { logoutApi } from '@/api/endpoints/auth'
import { AccountProfileModal } from '@/features/auth/components/AccountProfileModal'
import { useSessionHydration } from '@/features/auth/hooks/useSessionHydration'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  useSessionHydration()

  const { user, token, clearAuth, isAdmin } = useAuthStore()
  const { toast, hideToast } = useToastStore()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const currentPath = useRouterState({ select: (state) => state.location.pathname })

  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null)
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null)

  async function handleLogout() {
    try {
      await logoutApi()
    } catch {
    } finally {
      clearAuth()
      queryClient.clear()
      setIsDrawerOpen(false)
      navigate({ to: '/login' })
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-x-clip transition-colors duration-150">
      <NavbarHeader
        user={user}
        token={token}
        isAdmin={isAdmin()}
        currentPath={currentPath}
        isDrawerOpen={isDrawerOpen}
        drawerTriggerRef={drawerTriggerRef}
        profileTriggerRef={profileTriggerRef}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
      />

      <MobileNavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        triggerRef={drawerTriggerRef}
        user={user}
        token={token}
        isAdmin={isAdmin()}
        currentPath={currentPath}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-28 sm:pb-32 lg:pb-10">
        <Outlet />
      </main>

      <FloatingNavBar
        token={token}
        isAdmin={isAdmin()}
        currentPath={currentPath}
        isHidden={isDrawerOpen}
      />

      {toast && (
        <div className="fixed bottom-28 sm:bottom-32 lg:bottom-5 right-4 lg:right-5 z-50 max-w-md w-[calc(100%-2rem)] sm:w-full">
          <Toast type={toast.type} message={toast.message} onClose={hideToast} />
        </div>
      )}

      {token && user && (
        <AccountProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}
    </div>
  )
}
