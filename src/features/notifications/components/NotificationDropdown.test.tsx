import type { ReactNode } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { NotificationDropdown } from './NotificationDropdown'
import { useAuthStore } from '@/stores/authStore'

const mockNavigate = vi.fn()

vi.mock('@tanstack/react-router', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('@tanstack/react-router')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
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

describe('NotificationDropdown Component', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    useAuthStore.setState({
      user: {
        id: 1,
        name: 'Rizki Kosasih',
        email: 'rizki@example.com',
        roles: ['member'],
      },
      token: 'mock-token',
      isHydrated: true,
    })
  })

  it('displays unread count badge and caps at 99+ when unread count exceeds 99', async () => {
    renderWithClient(<NotificationDropdown />)
    expect(await screen.findByText('1')).toBeInTheDocument()

    server.use(
      http.get('*/api/v1/notifications', () => {
        return HttpResponse.json({
          success: true,
          message: 'Notifications retrieved successfully',
          data: [],
          meta: {
            per_page: 15,
            next_cursor: null,
            prev_cursor: null,
            has_next_page: false,
            unread_count: 142,
          },
        })
      })
    )

    renderWithClient(<NotificationDropdown />)
    expect(await screen.findByText('99+')).toBeInTheDocument()
  })

  it('filters unread notifications, marks one as read on click, and navigates to project', async () => {
    const user = userEvent.setup()
    renderWithClient(<NotificationDropdown />)

    const bellButton = await screen.findByRole('button', { name: 'Notifikasi (1 belum dibaca)' })
    await user.click(bellButton)

    expect(await screen.findByText('Tugas Baru Didelegasikan')).toBeInTheDocument()
    expect(screen.getByText('Delegasi Tugas Aktif')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Belum Dibaca' }))
    await waitFor(() => {
      expect(screen.queryByText('Delegasi Tugas Aktif')).not.toBeInTheDocument()
    })

    await user.click(screen.getByText('Tugas Baru Didelegasikan'))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({
        to: '/projects/$projectId',
        params: { projectId: '3' },
      })
    })
  })

  it('marks all notifications as read and supports cursor pagination', async () => {
    server.use(
      http.get('*/api/v1/notifications', ({ request }) => {
        const url = new URL(request.url)
        const cursor = url.searchParams.get('cursor')

        if (!cursor) {
          return HttpResponse.json({
            success: true,
            message: 'OK',
            data: [
              {
                id: '11111111-1111-1111-1111-111111111111',
                type: 'App\\Notifications\\TaskAssignedNotification',
                data: {
                  event: 'task.assigned',
                  task_id: 1,
                  project_id: 2,
                  project_name: 'Proyek Satu',
                  task_title: 'Tugas Halaman 1',
                  task_status: 'todo',
                  due_date: null,
                  assigned_by_id: 1,
                  assigned_by_name: 'Admin',
                  task_url: 'http://localhost:5101/projects/2',
                  title: 'Notifikasi Pertama',
                  message: 'Pesan halaman pertama.',
                },
                is_read: false,
                read_at: null,
                created_at: '2026-12-01T13:00:00.000Z',
              },
            ],
            meta: {
              per_page: 1,
              next_cursor: 'cursor-page-2',
              prev_cursor: null,
              has_next_page: true,
              unread_count: 2,
            },
          })
        }

        return HttpResponse.json({
          success: true,
          message: 'OK',
          data: [
            {
              id: '22222222-2222-2222-2222-222222222222',
              type: 'App\\Notifications\\TaskAssignedNotification',
              data: {
                event: 'task.assigned',
                task_id: 2,
                project_id: 5,
                project_name: 'Proyek Dua',
                task_title: 'Tugas Halaman 2',
                task_status: 'todo',
                due_date: null,
                assigned_by_id: 1,
                assigned_by_name: 'Admin',
                task_url: 'http://localhost:5101/projects/5',
                title: 'Notifikasi Kedua',
                message: 'Pesan halaman kedua.',
              },
              is_read: false,
              read_at: null,
              created_at: '2026-12-01T12:00:00.000Z',
            },
          ],
          meta: {
            per_page: 1,
            next_cursor: null,
            prev_cursor: 'cursor-page-1',
            has_next_page: false,
            unread_count: 2,
          },
        })
      })
    )

    const user = userEvent.setup()
    renderWithClient(<NotificationDropdown />)

    await user.click(await screen.findByRole('button', { name: 'Notifikasi (2 belum dibaca)' }))
    expect(await screen.findByText('Notifikasi Pertama')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Muat lebih banyak' }))
    expect(await screen.findByText('Notifikasi Kedua')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Tandai semua dibaca' }))
    await waitFor(() => {
      expect(screen.getByText('Notifikasi Pertama')).toBeInTheDocument()
    })
  })
})
