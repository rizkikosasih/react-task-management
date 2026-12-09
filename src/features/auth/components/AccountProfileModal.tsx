import { useId, useRef, useState } from 'react'
import { KeyRound, ShieldCheck, User as UserIcon } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { UserAvatar } from '@/components/ui/UserAvatar'
import { useAuthStore } from '@/stores/authStore'
import { ProfileInfoForm } from './ProfileInfoForm'
import { PasswordManagementForm } from './PasswordManagementForm'
import { OAuthLinkingSection } from './OAuthLinkingSection'

export interface AccountProfileModalProps {
  isOpen: boolean
  onClose: () => void
  triggerRef?: React.RefObject<HTMLElement | null>
}

type ProfileTab = 'profile' | 'password' | 'oauth'

const TABS: { id: ProfileTab; label: string; icon: typeof UserIcon }[] = [
  { id: 'profile', label: 'Profil', icon: UserIcon },
  { id: 'password', label: 'Kata Sandi', icon: KeyRound },
  { id: 'oauth', label: 'Akun OAuth', icon: ShieldCheck },
]

export function AccountProfileModal({ isOpen, onClose, triggerRef }: AccountProfileModalProps) {
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState<ProfileTab>('profile')
  const baseId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const role = user?.roles?.[0] || 'member'

  function handleClose() {
    setActiveTab('profile')
    onClose()
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null
    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % TABS.length
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + TABS.length) % TABS.length
    } else if (e.key === 'Home') {
      nextIndex = 0
    } else if (e.key === 'End') {
      nextIndex = TABS.length - 1
    }

    if (nextIndex !== null) {
      e.preventDefault()
      setActiveTab(TABS[nextIndex].id)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Profil & Keamanan Akun"
      triggerRef={triggerRef}
    >
      <div className="space-y-6">
        <div className="p-4 rounded-xl bg-surface-subtle border border-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar name={user?.name} avatarUrl={user?.avatar_url} size="lg" />
            <div className="min-w-0">
              <h4 className="text-base font-semibold text-foreground truncate">{user?.name}</h4>
              <p className="text-xs text-foreground-muted truncate">{user?.email}</p>
            </div>
          </div>
          <Badge variant={role === 'admin' ? 'admin' : 'member'}>{role.toUpperCase()}</Badge>
        </div>

        <div
          role="tablist"
          aria-label="Pengaturan Akun"
          className="grid grid-cols-3 gap-1.5 p-1 bg-surface-subtle rounded-lg border border-border"
        >
          {TABS.map((tab, index) => {
            const Icon = tab.icon
            const isSelected = activeTab === tab.id
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                id={`${baseId}-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? 'bg-surface text-foreground shadow-2xs'
                    : 'text-foreground-muted hover:text-foreground'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeTab}`}
          aria-labelledby={`${baseId}-tab-${activeTab}`}
        >
          {activeTab === 'profile' && <ProfileInfoForm />}
          {activeTab === 'password' && <PasswordManagementForm />}
          {activeTab === 'oauth' && <OAuthLinkingSection />}
        </div>
      </div>
    </Modal>
  )
}
