import type { ReactNode } from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { AdminUsersPage } from '@/routes/admin/users'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'

const mockNavigate = vi.fn()

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@tanstack/react-router')
  return {
    ...actual,
    createFileRoute: () => () => ({}),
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

describe('AdminUsersPage (/admin/users)', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    useToastStore.getState().hideToast()
    useAuthStore.setState({
      user: {
        id: 1,
        name: 'Rizki Kosasih',
        email: 'rizki@example.com',
        roles: ['admin'],
      },
      token: 'admin-token',
      isHydrated: true,
    })
  })

  it('shows loading state while session is hydrating before evaluating role guard', () => {
    useAuthStore.setState({
      user: null,
      token: 'pending-token',
      isHydrated: false,
    })

    renderWithClient(<AdminUsersPage />)

    expect(screen.getByText('Memeriksa hak akses sesi...')).toBeInTheDocument()
    expect(screen.queryByText('403 - Akses Ditolak')).not.toBeInTheDocument()
  })

  it('renders 403 forbidden screen for non-admin users without fetching admin API', () => {
    let wasFetched = false
    server.use(
      http.get('*/api/v1/admin/users', () => {
        wasFetched = true
        return HttpResponse.json({ success: true, data: [] })
      })
    )

    useAuthStore.setState({
      user: {
        id: 2,
        name: 'Budi Santoso',
        email: 'budi@example.com',
        roles: ['member'],
      },
      token: 'member-token',
      isHydrated: true,
    })

    renderWithClient(<AdminUsersPage />)

    expect(screen.getByText('403 - Akses Ditolak')).toBeInTheDocument()
    expect(wasFetched).toBe(false)
  })

  it('renders user table with disabled action buttons for self account and filters results', async () => {
    const user = userEvent.setup()
    renderWithClient(<AdminUsersPage />)

    const table = await screen.findByRole('table')
    expect(within(table).getByText('Rizki Kosasih')).toBeInTheDocument()
    expect(within(table).getByText('Budi Santoso')).toBeInTheDocument()
    expect(within(table).getByText('Siti Aminah')).toBeInTheDocument()

    const selfRoleButton = within(table).getByRole('button', {
      name: 'Ubah peran Rizki Kosasih menjadi member',
    })
    const selfStatusButton = within(table).getByRole('button', {
      name: 'Nonaktifkan Rizki Kosasih',
    })
    expect(selfRoleButton).toBeDisabled()
    expect(selfStatusButton).toBeDisabled()

    const budiRoleButton = within(table).getByRole('button', {
      name: 'Ubah peran Budi Santoso menjadi admin',
    })
    expect(budiRoleButton).toBeEnabled()

    await user.selectOptions(screen.getByLabelText('Filter status akun'), 'inactive')

    await waitFor(() => {
      const updatedTable = screen.getByRole('table')
      expect(within(updatedTable).getByText('Siti Aminah')).toBeInTheDocument()
      expect(within(updatedTable).queryByText('Budi Santoso')).not.toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Atur Ulang' }))
    await waitFor(() => {
      expect(within(screen.getByRole('table')).getByText('Budi Santoso')).toBeInTheDocument()
    })
  })

  it('opens confirmation modal and mutates user role and status', async () => {
    const user = userEvent.setup()
    renderWithClient(<AdminUsersPage />)

    const table = await screen.findByRole('table')
    await user.click(
      within(table).getByRole('button', { name: 'Ubah peran Budi Santoso menjadi admin' })
    )

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Konfirmasi Perubahan Peran')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Ubah ke Admin' }))

    await waitFor(() => {
      expect(useToastStore.getState().toast?.message).toBe(
        'Peran Budi Santoso berhasil diubah menjadi admin.'
      )
    })

    await user.click(
      within(screen.getByRole('table')).getByRole('button', { name: 'Nonaktifkan Budi Santoso' })
    )
    const deactivateDialog = await screen.findByRole('dialog')
    await user.click(within(deactivateDialog).getByRole('button', { name: 'Nonaktifkan Akun' }))

    await waitFor(() => {
      expect(useToastStore.getState().toast?.message).toBe(
        'Akun Budi Santoso berhasil dinonaktifkan.'
      )
    })
  })
})
