import type { ReactNode } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { LoginForm } from './LoginForm'
import { RegisterForm } from './RegisterForm'
import { useAuthStore } from '@/stores/authStore'

const mockNavigate = vi.fn()

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@tanstack/react-router')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ children, to, ...rest }: { children: ReactNode; to: string }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
  }
})

function renderWithClient(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}

describe('LoginForm & RegisterForm', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    useAuthStore.setState({ user: null, token: null, isHydrated: true })
  })

  it('logs in successfully and navigates to projects', async () => {
    const user = userEvent.setup()
    renderWithClient(<LoginForm />)

    await user.type(screen.getByLabelText('Alamat Email'), 'rizki@example.com')
    await user.type(screen.getByLabelText('Kata Sandi'), 'rahasia123')
    await user.click(screen.getByRole('button', { name: 'Masuk' }))

    await waitFor(() => {
      expect(useAuthStore.getState().token).toBe('mock-sanctum-token')
      expect(mockNavigate).toHaveBeenCalledWith({ to: '/projects' })
    })
  })

  it('displays backend 403 deactivated account message on LoginForm', async () => {
    const user = userEvent.setup()
    renderWithClient(<LoginForm />)

    await user.type(screen.getByLabelText('Alamat Email'), 'nonaktif@example.com')
    await user.type(screen.getByLabelText('Kata Sandi'), 'Password123!')
    await user.click(screen.getByRole('button', { name: 'Masuk' }))

    expect(
      await screen.findByText('Akun Anda telah dinonaktifkan. Hubungi administrator.')
    ).toBeInTheDocument()
  })

  it('enforces backend password complexity rules on RegisterForm', async () => {
    const user = userEvent.setup()
    renderWithClient(<RegisterForm />)

    await user.type(screen.getByLabelText('Nama Lengkap'), 'Budi Santoso')
    await user.type(screen.getByLabelText('Alamat Email'), 'budi@example.com')
    await user.type(screen.getByLabelText('Kata Sandi'), 'lemah123')
    await user.type(screen.getByLabelText('Konfirmasi Kata Sandi'), 'lemah123')
    await user.click(screen.getByRole('button', { name: 'Daftar Akun' }))

    expect(await screen.findByText('Kata sandi wajib memuat simbol')).toBeInTheDocument()
  })

  it('surfaces backend 422 validation error via extractApiErrorMessage on RegisterForm', async () => {
    server.use(
      http.post('*/api/v1/auth/register', () => {
        return HttpResponse.json(
          {
            success: false,
            message: 'The given data was invalid.',
            errors: {
              email: ['Email sudah terdaftar di sistem.'],
            },
          },
          { status: 422 }
        )
      })
    )

    const user = userEvent.setup()
    renderWithClient(<RegisterForm />)

    await user.type(screen.getByLabelText('Nama Lengkap'), 'Budi Santoso')
    await user.type(screen.getByLabelText('Alamat Email'), 'budi@example.com')
    await user.type(screen.getByLabelText('Kata Sandi'), 'Password123!')
    await user.type(screen.getByLabelText('Konfirmasi Kata Sandi'), 'Password123!')
    await user.click(screen.getByRole('button', { name: 'Daftar Akun' }))

    expect(await screen.findByText('Email sudah terdaftar di sistem.')).toBeInTheDocument()
  })

  it('registers valid user and stores session token', async () => {
    const user = userEvent.setup()
    renderWithClient(<RegisterForm />)

    await user.type(screen.getByLabelText('Nama Lengkap'), 'Budi Santoso')
    await user.type(screen.getByLabelText('Alamat Email'), 'budi@example.com')
    await user.type(screen.getByLabelText('Kata Sandi'), 'Password123!')
    await user.type(screen.getByLabelText('Konfirmasi Kata Sandi'), 'Password123!')
    await user.click(screen.getByRole('button', { name: 'Daftar Akun' }))

    await waitFor(() => {
      expect(useAuthStore.getState().token).toBe('mock-register-token')
      expect(mockNavigate).toHaveBeenCalledWith({ to: '/projects' })
    })
  })
})
