import { useEffect, useId, useRef, useState } from 'react'
import { Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { UserAvatar } from '@/components/ui/UserAvatar'
import { Toast } from '@/components/feedback/Toast'
import { useAuthStore } from '@/stores/authStore'
import { useAuthMutations } from '@/features/auth/hooks/useAuthMutations'
import { extractApiErrorMessage } from '@/utils/apiError'
import { validateAvatarFile, validateExternalAvatarUrl } from '@/features/auth/schemas/authSchemas'

export interface ProfileInfoFormProps {
  onSuccess?: () => void
}

export function ProfileInfoForm({ onSuccess }: ProfileInfoFormProps) {
  const { user } = useAuthStore()
  const { modifyProfileMutation } = useAuthMutations()
  const fileInputId = useId()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  const [name, setName] = useState(user?.name ?? '')
  const [avatarMode, setAvatarMode] = useState<'url' | 'file'>('url')
  const [avatarUrlInput, setAvatarUrlInput] = useState(user?.avatar_url ?? '')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  function clearSelectedFile() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPreviewObjectUrl(null)
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function handleModeSwitch(mode: 'url' | 'file') {
    setAvatarMode(mode)
    setFeedback(null)
    if (mode === 'url') {
      clearSelectedFile()
    } else {
      setAvatarUrlInput('')
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null
    setFeedback(null)

    if (!file) {
      clearSelectedFile()
      return
    }

    const fileError = validateAvatarFile(file)
    if (fileError) {
      clearSelectedFile()
      setFeedback({ type: 'error', message: fileError })
      return
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
    }
    const nextUrl = URL.createObjectURL(file)
    previewUrlRef.current = nextUrl
    setPreviewObjectUrl(nextUrl)
    setAvatarUrlInput('')
    setSelectedFile(file)
  }

  async function handleRemoveAvatar() {
    setFeedback(null)
    try {
      await modifyProfileMutation.mutateAsync({ avatar_url: null })
      setAvatarUrlInput('')
      clearSelectedFile()
      setFeedback({ type: 'success', message: 'Avatar berhasil dihapus.' })
      onSuccess?.()
    } catch (err) {
      setFeedback({
        type: 'error',
        message: extractApiErrorMessage(err, 'Gagal menghapus avatar.'),
      })
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFeedback(null)

    const trimmedName = name.trim()
    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setFeedback({
        type: 'error',
        message: 'Nama lengkap harus antara 2 hingga 120 karakter.',
      })
      return
    }

    try {
      if (avatarMode === 'file' && selectedFile) {
        const fileError = validateAvatarFile(selectedFile)
        if (fileError) {
          setFeedback({ type: 'error', message: fileError })
          return
        }
        const formData = new FormData()
        formData.append('name', trimmedName)
        formData.append('avatar', selectedFile)
        formData.append('_method', 'PUT')
        const res = await modifyProfileMutation.mutateAsync(formData)
        clearSelectedFile()
        setAvatarUrlInput(res.data.user.avatar_url ?? '')
        setFeedback({ type: 'success', message: 'Profil berhasil disimpan.' })
        onSuccess?.()
        return
      }

      const trimmedUrl = avatarUrlInput.trim()
      const currentAvatar = user?.avatar_url ?? ''
      const payload: { name: string; avatar_url?: string | null } = { name: trimmedName }

      if (avatarMode === 'url' && trimmedUrl !== '' && trimmedUrl !== currentAvatar) {
        const urlError = validateExternalAvatarUrl(trimmedUrl)
        if (urlError) {
          setFeedback({ type: 'error', message: urlError })
          return
        }
        payload.avatar_url = trimmedUrl
      }

      await modifyProfileMutation.mutateAsync(payload)
      setFeedback({ type: 'success', message: 'Profil berhasil disimpan.' })
      onSuccess?.()
    } catch (err) {
      setFeedback({
        type: 'error',
        message: extractApiErrorMessage(err, 'Gagal menyimpan perubahan profil.'),
      })
    }
  }

  const displayedAvatar =
    previewObjectUrl ?? (avatarUrlInput.trim() !== '' ? avatarUrlInput.trim() : user?.avatar_url)

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {feedback && (
        <Toast type={feedback.type} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-surface-subtle border border-border">
        <div className="flex items-center gap-3 min-w-0">
          <UserAvatar name={name || user?.name} avatarUrl={displayedAvatar} size="lg" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">Pratinjau Avatar</p>
            <p className="text-[11px] text-foreground-muted">
              {selectedFile
                ? selectedFile.name
                : user?.avatar_url
                  ? 'Avatar aktif tersimpan'
                  : 'Belum ada foto profil'}
            </p>
          </div>
        </div>
        {user?.avatar_url && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleRemoveAvatar}
            disabled={modifyProfileMutation.isPending}
            aria-label="Hapus Avatar"
            className="text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hapus</span>
          </Button>
        )}
      </div>

      <Input
        label="Nama Lengkap"
        name="profile-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nama lengkap Anda"
        required
      />

      <div className="space-y-2">
        <span className="block text-sm font-medium text-foreground">Sumber Foto Profil</span>
        <div className="grid grid-cols-2 gap-2 p-1 bg-surface-subtle rounded-lg border border-border">
          <button
            type="button"
            onClick={() => handleModeSwitch('url')}
            className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
              avatarMode === 'url'
                ? 'bg-surface text-foreground shadow-2xs'
                : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            URL Eksternal
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('file')}
            className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
              avatarMode === 'file'
                ? 'bg-surface text-foreground shadow-2xs'
                : 'text-foreground-muted hover:text-foreground'
            }`}
          >
            Unggah Berkas
          </button>
        </div>
      </div>

      {avatarMode === 'url' ? (
        <div className="space-y-1">
          <Input
            label="URL Avatar (HTTPS)"
            name="avatar-url"
            type="url"
            placeholder="https://example.com/avatar.png"
            value={avatarUrlInput}
            onChange={(e) => {
              setAvatarUrlInput(e.target.value)
              clearSelectedFile()
            }}
          />
          <p className="text-[11px] text-foreground-muted">
            Gunakan tautan gambar berawalan https:// maksimal 2048 karakter.
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <label htmlFor={fileInputId} className="block text-sm font-medium text-foreground">
            Berkas Avatar Lokal
          </label>
          <label
            htmlFor={fileInputId}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-border bg-surface-subtle hover:border-primary cursor-pointer text-xs text-foreground-muted hover:text-foreground transition-colors"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {selectedFile ? selectedFile.name : 'Pilih berkas JPEG, PNG, atau WebP (maks. 2 MB)'}
            </span>
          </label>
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button type="submit" isLoading={modifyProfileMutation.isPending}>
          Simpan Profil
        </Button>
      </div>
    </form>
  )
}
