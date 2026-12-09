import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Toast } from '@/components/feedback/Toast'
import { useAuthStore } from '@/stores/authStore'
import { useAuthMutations } from '@/features/auth/hooks/useAuthMutations'
import { extractApiErrorMessage, extractFieldErrors } from '@/utils/apiError'
import { passwordPolicySchema } from '@/features/auth/schemas/authSchemas'

const basePasswordSchema = z.object({
  current_password: z.string().optional(),
  password: passwordPolicySchema,
  password_confirmation: z.string().min(1, 'Konfirmasi kata sandi wajib diisi'),
})

type PasswordFormValues = z.infer<typeof basePasswordSchema>

export function PasswordManagementForm() {
  const { user } = useAuthStore()
  const { changePasswordMutation } = useAuthMutations()
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  const requiresCurrentPassword = user?.has_local_password !== false

  const schema = basePasswordSchema
    .refine(
      (data) =>
        !requiresCurrentPassword ||
        (typeof data.current_password === 'string' && data.current_password.trim().length > 0),
      {
        message: 'Kata sandi saat ini wajib diisi',
        path: ['current_password'],
      }
    )
    .refine((data) => data.password === data.password_confirmation, {
      message: 'Konfirmasi kata sandi baru tidak cocok',
      path: ['password_confirmation'],
    })

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      current_password: '',
      password: '',
      password_confirmation: '',
    },
  })

  async function onSubmit(values: PasswordFormValues) {
    setFeedback(null)
    try {
      const payload = requiresCurrentPassword
        ? {
            current_password: values.current_password,
            password: values.password,
            password_confirmation: values.password_confirmation,
          }
        : {
            password: values.password,
            password_confirmation: values.password_confirmation,
          }

      const res = await changePasswordMutation.mutateAsync(payload)
      reset({
        current_password: '',
        password: '',
        password_confirmation: '',
      })
      const revokedCount = res.data.revoked_other_sessions
      setFeedback({
        type: 'success',
        message:
          revokedCount > 0
            ? `Kata sandi berhasil disimpan. ${revokedCount} sesi perangkat lain telah dicabut.`
            : 'Kata sandi berhasil disimpan.',
      })
    } catch (err) {
      const fieldErrors = extractFieldErrors(err)
      if (fieldErrors.current_password) {
        setError('current_password', { message: fieldErrors.current_password })
      }
      if (fieldErrors.password) {
        setError('password', { message: fieldErrors.password })
      }
      setFeedback({
        type: 'error',
        message: extractApiErrorMessage(err, 'Gagal menyimpan kata sandi baru.'),
      })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {feedback && (
        <Toast type={feedback.type} message={feedback.message} onClose={() => setFeedback(null)} />
      )}

      {!requiresCurrentPassword && (
        <div className="p-3 rounded-lg bg-surface-subtle border border-border text-xs text-foreground-muted leading-relaxed">
          Akun Anda belum memiliki kata sandi lokal. Atur kata sandi awal agar Anda juga dapat masuk
          menggunakan alamat email dan kata sandi.
        </div>
      )}

      {requiresCurrentPassword && (
        <Input
          label="Kata Sandi Saat Ini"
          type="password"
          placeholder="••••••••"
          error={errors.current_password?.message}
          {...register('current_password')}
        />
      )}

      <div className="space-y-1">
        <Input
          label="Kata Sandi Baru"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <p className="text-[11px] text-foreground-muted">
          Minimal 8 hingga 128 karakter, wajib memuat huruf, angka, dan simbol.
        </p>
      </div>

      <Input
        label="Konfirmasi Kata Sandi Baru"
        type="password"
        placeholder="••••••••"
        error={errors.password_confirmation?.message}
        {...register('password_confirmation')}
      />

      <div className="flex justify-end pt-2">
        <Button type="submit" isLoading={changePasswordMutation.isPending}>
          {requiresCurrentPassword ? 'Ubah Kata Sandi' : 'Atur Kata Sandi Awal'}
        </Button>
      </div>
    </form>
  )
}
