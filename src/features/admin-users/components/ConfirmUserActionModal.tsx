import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { AdminUser, UserRole } from '@/types/adminUser'

export type PendingUserAction =
  | {
      user: AdminUser
      type: 'role'
      nextRole: UserRole
    }
  | {
      user: AdminUser
      type: 'status'
      nextIsActive: boolean
    }

export interface ConfirmUserActionModalProps {
  action: PendingUserAction | null
  onClose: () => void
  onConfirm: (action: PendingUserAction) => void
  isLoading?: boolean
}

export function ConfirmUserActionModal({
  action,
  onClose,
  onConfirm,
  isLoading = false,
}: ConfirmUserActionModalProps) {
  if (!action) {
    return null
  }

  const isDangerAction =
    (action.type === 'status' && !action.nextIsActive) ||
    (action.type === 'role' && action.nextRole === 'member')

  const title =
    action.type === 'role'
      ? 'Konfirmasi Perubahan Peran'
      : action.nextIsActive
        ? 'Konfirmasi Aktivasi Akun'
        : 'Konfirmasi Penonaktifan Akun'

  const description =
    action.type === 'role'
      ? `Apakah Anda yakin ingin mengubah peran ${action.user.name} (${action.user.email}) menjadi ${action.nextRole.toUpperCase()}?`
      : action.nextIsActive
        ? `Apakah Anda yakin ingin mengaktifkan kembali akun ${action.user.name} (${action.user.email}) agar dapat masuk dan menerima tugas kembali?`
        : `Apakah Anda yakin ingin menonaktifkan akun ${action.user.name} (${action.user.email})? Seluruh sesi masuk aktif pengguna ini akan dicabut dan penugasan tugas baru diblokir tanpa menghapus riwayat proyek.`

  const confirmLabel =
    action.type === 'role'
      ? `Ubah ke ${action.nextRole === 'admin' ? 'Admin' : 'Member'}`
      : action.nextIsActive
        ? 'Aktifkan Akun'
        : 'Nonaktifkan Akun'

  return (
    <Modal isOpen={Boolean(action)} onClose={onClose} title={title}>
      <div className="space-y-5">
        <p className="text-sm text-foreground-muted leading-relaxed">{description}</p>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
            Batal
          </Button>
          <Button
            type="button"
            variant={isDangerAction ? 'danger' : 'primary'}
            onClick={() => onConfirm(action)}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
