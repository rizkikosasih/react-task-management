import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from '@tanstack/react-router'
import { UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Toast } from '@/components/feedback/Toast'
import { extractApiErrorMessage } from '@/utils/apiError'
import { useAuthMutations } from '../hooks/useAuthMutations'
import { passwordPolicySchema } from '../schemas/authSchemas'

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Nama minimal 2 karakter')
      .max(255, 'Nama maksimal 255 karakter'),
    email: z.string().email('Format email tidak valid').max(255, 'Email maksimal 255 karakter'),
    password: passwordPolicySchema,
    password_confirmation: z.string().min(1, 'Konfirmasi kata sandi wajib diisi'),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Konfirmasi kata sandi tidak cocok',
    path: ['password_confirmation'],
  })

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const { registerMutation } = useAuthMutations()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  })

  function onSubmit(values: RegisterFormValues) {
    registerMutation.mutate(values)
  }

  return (
    <div className="w-full max-w-md bg-surface p-8 rounded-xl border border-border shadow-sm space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-subtle text-primary-accent border border-border mb-2">
          <UserPlus className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">Registrasi Anggota</h2>
        <p className="text-sm text-foreground-muted">
          Buat akun baru untuk mulai menerima penugasan pekerjaan tim
        </p>
      </div>

      {registerMutation.isError && (
        <Toast
          type="error"
          message={extractApiErrorMessage(registerMutation.error, 'Registrasi gagal diproses.')}
        />
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Nama Lengkap"
          placeholder="Budi Santoso"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Alamat Email"
          type="email"
          placeholder="budi@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="space-y-1">
          <Input
            label="Kata Sandi"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />
          <p className="text-[11px] text-foreground-muted">
            Minimal 8 hingga 128 karakter dengan kombinasi huruf, angka, dan simbol.
          </p>
        </div>

        <Input
          label="Konfirmasi Kata Sandi"
          type="password"
          placeholder="••••••••"
          error={errors.password_confirmation?.message}
          {...register('password_confirmation')}
        />

        <Button type="submit" className="w-full" isLoading={registerMutation.isPending}>
          Daftar Akun
        </Button>
      </form>

      <p className="text-center text-xs text-foreground-muted">
        Sudah memiliki akun?{' '}
        <Link to="/login" className="text-primary-accent font-medium hover:underline">
          Masuk di sini
        </Link>
      </p>
    </div>
  )
}
