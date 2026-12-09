import { createRootRoute, Outlet, useNavigate } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'
import { Toast } from '@/components/feedback/Toast'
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
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors duration-150">
      <NavbarHeader
        user={user}
        token={token}
        isAdmin={isAdmin()}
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
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md w-full px-4 sm:px-0">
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
