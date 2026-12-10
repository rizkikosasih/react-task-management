import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { AccountProfileModal } from './AccountProfileModal'
import { useAuthStore } from '@/stores/authStore'

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@tanstack/react-router')
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  }
})

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}

describe('AccountProfileModal Component', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: {
        id: 1,
        name: 'Rizki Kosasih',
        email: 'rizki@example.com',
        avatar_url: 'https://cdn.example.com/avatars/rizki.png',
        has_local_password: true,
        roles: ['admin'],
      },
      token: 'mock-token',
      isHydrated: true,
    })
  })

  it('renders user details and 3 accessible tabs when modal is open', () => {
    renderWithClient(<AccountProfileModal isOpen={true} onClose={vi.fn()} />)

    expect(screen.getByText('Profil & Keamanan Akun')).toBeInTheDocument()
    expect(screen.getByText('Rizki Kosasih')).toBeInTheDocument()
    expect(screen.getByText('rizki@example.com')).toBeInTheDocument()
    expect(screen.getByText('ADMIN')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Profil' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Kata Sandi' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Akun OAuth' })).toBeInTheDocument()
  })

  it('modifies profile name and https avatar URL via PUT /api/v1/auth/profile', async () => {
    const user = userEvent.setup()
    renderWithClient(<AccountProfileModal isOpen={true} onClose={vi.fn()} />)

    const nameInput = screen.getByLabelText('Nama Lengkap')
    await user.clear(nameInput)
    await user.type(nameInput, 'Rizki Pratama')

    const urlInput = screen.getByLabelText('URL Avatar (HTTPS)')
    await user.clear(urlInput)
    await user.type(urlInput, 'https://cdn.example.com/avatars/baru.png')

    await user.click(screen.getByRole('button', { name: 'Simpan Profil' }))

    expect(await screen.findByText('Profil berhasil disimpan.')).toBeInTheDocument()
    expect(useAuthStore.getState().user?.name).toBe('Rizki Pratama')
    expect(useAuthStore.getState().user?.avatar_url).toBe(
      'https://cdn.example.com/avatars/baru.png'
    )
  })

  it('rejects non-https avatar URL before calling API', async () => {
    const user = userEvent.setup()
    renderWithClient(<AccountProfileModal isOpen={true} onClose={vi.fn()} />)

    const urlInput = screen.getByLabelText('URL Avatar (HTTPS)')
    await user.clear(urlInput)
    await user.type(urlInput, 'http://insecure.example.com/avatar.png')

    await user.click(screen.getByRole('button', { name: 'Simpan Profil' }))

    expect(
      await screen.findByText('URL avatar wajib menggunakan skema https:// yang valid.')
    ).toBeInTheDocument()
  })

  it('uploads valid avatar file via FormData POST with _method=PUT and supports removing avatar', async () => {
    let capturedMethodField: FormDataEntryValue | null = null
    server.use(
      http.post('*/api/v1/auth/profile', async ({ request }) => {
        const formData = await request.formData()
        capturedMethodField = formData.get('_method')
        return HttpResponse.json({
          success: true,
          message: 'Profile modified successfully',
          data: {
            user: {
              id: 1,
              name: 'Rizki Kosasih',
              email: 'rizki@example.com',
              avatar_url: 'http://localhost:8101/storage/avatars/1/new.png',
              has_local_password: true,
              roles: ['admin'],
            },
            roles: ['admin'],
            permissions: [],
          },
        })
      })
    )

    const user = userEvent.setup()
    renderWithClient(<AccountProfileModal isOpen={true} onClose={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Unggah Berkas' }))
    const fileInput = screen.getByLabelText('Berkas Avatar Lokal')
    const validFile = new File(['avatar-bytes'], 'avatar.png', { type: 'image/png' })
    await user.upload(fileInput, validFile)

    await user.click(screen.getByRole('button', { name: 'Simpan Profil' }))

    expect(await screen.findByText('Profil berhasil disimpan.')).toBeInTheDocument()
    expect(capturedMethodField).toBe('PUT')

    await user.click(screen.getByRole('button', { name: 'Hapus Avatar' }))
    expect(await screen.findByText('Avatar berhasil dihapus.')).toBeInTheDocument()
    expect(useAuthStore.getState().user?.avatar_url).toBeNull()
  })

  it('requires current_password fail-closed when has_local_password is true or undefined, and hides it when false', async () => {
    const user = userEvent.setup()
    renderWithClient(<AccountProfileModal isOpen={true} onClose={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: 'Kata Sandi' }))
    expect(screen.getByLabelText('Kata Sandi Saat Ini')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Kata Sandi Saat Ini'), 'Password123!')
    await user.type(screen.getByLabelText('Kata Sandi Baru'), 'NewPassword456!')
    await user.type(screen.getByLabelText('Konfirmasi Kata Sandi Baru'), 'NewPassword456!')
    await user.click(screen.getByRole('button', { name: 'Ubah Kata Sandi' }))

    expect(
      await screen.findByText('Kata sandi berhasil disimpan. 1 sesi perangkat lain telah dicabut.')
    ).toBeInTheDocument()

    act(() => {
      useAuthStore.setState({
        user: {
          id: 2,
          name: 'Pengguna OAuth',
          email: 'oauth@example.com',
          has_local_password: false,
          roles: ['member'],
        },
        token: 'oauth-token',
        isHydrated: true,
      })
    })

    await waitFor(() => {
      expect(screen.queryByLabelText('Kata Sandi Saat Ini')).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'Atur Kata Sandi Awal' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Kata Sandi Baru'), 'InitialPass123!')
    await user.type(screen.getByLabelText('Konfirmasi Kata Sandi Baru'), 'InitialPass123!')
    await user.click(screen.getByRole('button', { name: 'Atur Kata Sandi Awal' }))

    await waitFor(() => {
      expect(useAuthStore.getState().user?.has_local_password).toBe(true)
    })
  })

  it('switches to OAuth tab, toggles google/github, validates empty token, and links account', async () => {
    server.use(
      http.post('*/api/v1/oauth/google/link', () => {
        return HttpResponse.json({
          success: true,
          message: 'google linked successfully',
          data: {
            user: {
              id: 1,
              name: 'Rizki Kosasih',
              email: 'rizki@example.com',
              roles: ['admin'],
            },
          },
        })
      })
    )

    const user = userEvent.setup()
    renderWithClient(<AccountProfileModal isOpen={true} onClose={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: 'Akun OAuth' }))

    await user.click(screen.getByRole('button', { name: 'GitHub' }))
    expect(screen.getByText('Buka peramban untuk verifikasi akun GitHub.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Google' }))
    await user.click(screen.getByRole('button', { name: 'Validasi & Tautkan Akun' }))
    expect(
      screen.getByText('Masukkan token autentikasi eksternal terlebih dahulu.')
    ).toBeInTheDocument()

    const tokenInput = screen.getByPlaceholderText('Tempelkan id_token atau access_token Google...')
    await user.type(tokenInput, 'valid-google-token')
    await user.click(screen.getByRole('button', { name: 'Validasi & Tautkan Akun' }))

    expect(await screen.findByText('Akun Google berhasil ditautkan.')).toBeInTheDocument()
  })
})
