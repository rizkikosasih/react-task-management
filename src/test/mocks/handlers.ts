import { http, HttpResponse } from 'msw'
import type { AdminUser } from '@/types/adminUser'
import type { AppNotification } from '@/types/notification'

interface MockTask {
  id: number
  project_id: number
  title: string
  description: string
  status: string
  created_at: string
}

let mockTasks: MockTask[] = []
let mockUsers: AdminUser[] = []
let mockNotifications: AppNotification[] = []
let mockCurrentUser: AdminUser = {
  id: 1,
  name: 'Rizki Kosasih',
  email: 'rizki@example.com',
  avatar_url: null,
  is_active: true,
  is_oauth_user: false,
  has_local_password: true,
  roles: ['admin'],
  last_login_at: '2026-12-01T13:00:00.000Z',
  deactivated_at: null,
  created_at: '2026-12-01T12:00:00.000Z',
}

function initializeMockData() {
  mockTasks = [
    {
      id: 101,
      project_id: 1,
      title: 'Tugas Pertama',
      description: 'Deskripsi tugas pertama',
      status: 'todo',
      created_at: '2026-11-01',
    },
  ]

  mockCurrentUser = {
    id: 1,
    name: 'Rizki Kosasih',
    email: 'rizki@example.com',
    avatar_url: null,
    is_active: true,
    is_oauth_user: false,
    has_local_password: true,
    roles: ['admin'],
    last_login_at: '2026-12-01T13:00:00.000Z',
    deactivated_at: null,
    created_at: '2026-12-01T12:00:00.000Z',
  }

  mockUsers = [
    { ...mockCurrentUser },
    {
      id: 2,
      name: 'Budi Santoso',
      email: 'budi@example.com',
      avatar_url: null,
      is_active: true,
      is_oauth_user: false,
      has_local_password: true,
      roles: ['member'],
      last_login_at: '2026-12-01T14:00:00.000Z',
      deactivated_at: null,
      created_at: '2026-12-01T12:15:00.000Z',
    },
    {
      id: 3,
      name: 'Siti Aminah',
      email: 'siti@example.com',
      avatar_url: 'https://cdn.example.com/avatars/siti.png',
      is_active: false,
      is_oauth_user: true,
      has_local_password: false,
      roles: ['member'],
      last_login_at: null,
      deactivated_at: '2026-12-02T09:00:00.000Z',
      created_at: '2026-12-01T12:30:00.000Z',
    },
  ]

  mockNotifications = [
    {
      id: '9d9e0f20-4a12-4c8d-9b34-01a2b3c4d5e6',
      type: 'App\\Notifications\\TaskAssignedNotification',
      data: {
        event: 'task.assigned',
        task_id: 12,
        project_id: 3,
        project_name: 'Portal Internal',
        task_title: 'Integrasi Worker Antrean',
        task_status: 'todo',
        due_date: '2026-12-10',
        assigned_by_id: 1,
        assigned_by_name: 'Admin Proyek',
        task_url: 'http://localhost:5101/projects/3',
        title: 'Tugas Baru Didelegasikan',
        message:
          'Anda ditugaskan pada tugas "Integrasi Worker Antrean" di proyek "Portal Internal".',
      },
      is_read: false,
      read_at: null,
      created_at: '2026-12-01T13:00:00.000Z',
    },
    {
      id: '9d9e0f20-4a12-4c8d-9b34-01a2b3c4d5e7',
      type: 'App\\Notifications\\TaskAssignedNotification',
      data: {
        event: 'task.assigned',
        task_id: 15,
        project_id: 4,
        project_name: 'Aplikasi Pelanggan',
        task_title: 'Pengujian Papan Kanban',
        task_status: 'in_progress',
        due_date: '2026-12-12',
        assigned_by_id: 1,
        assigned_by_name: 'Admin Proyek',
        task_url: 'http://localhost:5101/projects/4',
        title: 'Delegasi Tugas Aktif',
        message:
          'Anda ditugaskan pada tugas "Pengujian Papan Kanban" di proyek "Aplikasi Pelanggan".',
      },
      is_read: true,
      read_at: '2026-12-01T14:00:00.000Z',
      created_at: '2026-12-01T12:00:00.000Z',
    },
  ]
}

initializeMockData()

export function resetMockTasks() {
  initializeMockData()
}

export const handlers = [
  http.options('*', () => {
    return new HttpResponse(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Idempotency-Key',
      },
    })
  }),

  http.post('*/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string }
    if (body.email === 'nonaktif@example.com') {
      return HttpResponse.json(
        {
          success: false,
          message: 'Akun Anda telah dinonaktifkan. Hubungi administrator.',
          errors: { account: ['Akun berstatus nonaktif.'] },
        },
        { status: 403 }
      )
    }
    if (body.password === 'salah') {
      return HttpResponse.json(
        {
          success: false,
          message: 'Invalid credentials',
          errors: null,
        },
        { status: 401 }
      )
    }
    return HttpResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        user: mockCurrentUser,
        token: 'mock-sanctum-token',
      },
      meta: null,
    })
  }),

  http.post('*/api/v1/auth/register', async ({ request }) => {
    const body = (await request.json()) as { name: string; email: string }
    return HttpResponse.json(
      {
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            ...mockCurrentUser,
            id: 10,
            name: body.name,
            email: body.email,
            roles: ['member'],
          },
          token: 'mock-register-token',
        },
        meta: null,
      },
      { status: 201 }
    )
  }),

  http.post('*/api/v1/auth/logout', () => {
    return HttpResponse.json({
      success: true,
      message: 'Logout successful',
      data: null,
      meta: null,
    })
  }),

  http.get('*/api/v1/auth/me', () => {
    return HttpResponse.json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        user: mockCurrentUser,
        roles: mockCurrentUser.roles,
        permissions: [],
      },
      meta: null,
    })
  }),

  http.put('*/api/v1/auth/profile', async ({ request }) => {
    const body = (await request.json()) as { name?: string; avatar_url?: string | null }
    if (typeof body.name === 'string') {
      mockCurrentUser.name = body.name
    }
    if ('avatar_url' in body) {
      mockCurrentUser.avatar_url = body.avatar_url ?? null
    }
    return HttpResponse.json({
      success: true,
      message: 'Profile modified successfully',
      data: {
        user: { ...mockCurrentUser },
        roles: mockCurrentUser.roles,
        permissions: [],
      },
      meta: null,
    })
  }),

  http.post('*/api/v1/auth/profile', async ({ request }) => {
    const formData = await request.formData()
    const nameField = formData.get('name')
    if (typeof nameField === 'string' && nameField.trim() !== '') {
      mockCurrentUser.name = nameField.trim()
    }
    mockCurrentUser.avatar_url = 'http://localhost:8101/storage/avatars/1/uploaded.png'
    return HttpResponse.json({
      success: true,
      message: 'Profile modified successfully',
      data: {
        user: { ...mockCurrentUser },
        roles: mockCurrentUser.roles,
        permissions: [],
      },
      meta: null,
    })
  }),

  http.put('*/api/v1/auth/password', async () => {
    mockCurrentUser.has_local_password = true
    return HttpResponse.json({
      success: true,
      message: 'Password changed successfully',
      data: {
        has_local_password: true,
        revoked_other_sessions: 1,
      },
      meta: null,
    })
  }),

  http.get('*/api/v1/oauth/:provider/redirect', ({ params }) => {
    return HttpResponse.json({
      success: true,
      message: 'OK',
      data: {
        redirect_url: `https://accounts.example.com/oauth/${String(params.provider)}`,
      },
      meta: null,
    })
  }),

  http.post('*/api/v1/oauth/:provider/link', ({ params }) => {
    return HttpResponse.json({
      success: true,
      message: `${String(params.provider)} linked successfully`,
      data: {
        user: { ...mockCurrentUser, is_oauth_user: true },
      },
      meta: null,
    })
  }),

  http.get('*/api/v1/admin/users', ({ request }) => {
    const url = new URL(request.url)
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase()
    const role = url.searchParams.get('role')
    const status = url.searchParams.get('status')

    const filtered = mockUsers.filter((item) => {
      if (
        search &&
        !item.name.toLowerCase().includes(search) &&
        !item.email.toLowerCase().includes(search)
      ) {
        return false
      }
      if (role && !item.roles.includes(role as 'admin' | 'member')) {
        return false
      }
      if (status === 'active' && !item.is_active) {
        return false
      }
      if (status === 'inactive' && item.is_active) {
        return false
      }
      return true
    })

    return HttpResponse.json({
      success: true,
      message: 'Users retrieved successfully',
      data: filtered,
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: filtered.length,
        has_next_page: false,
      },
    })
  }),

  http.patch('*/api/v1/admin/users/:id/role', async ({ params, request }) => {
    const userId = Number(params.id)
    const body = (await request.json()) as { role: 'admin' | 'member' }
    const target = mockUsers.find((u) => u.id === userId)
    if (!target) {
      return HttpResponse.json({ success: false, message: 'User not found' }, { status: 404 })
    }
    target.roles = [body.role]
    return HttpResponse.json({
      success: true,
      message: 'User role changed successfully',
      data: { ...target },
      meta: null,
    })
  }),

  http.patch('*/api/v1/admin/users/:id/status', async ({ params, request }) => {
    const userId = Number(params.id)
    const body = (await request.json()) as { is_active: boolean }
    const target = mockUsers.find((u) => u.id === userId)
    if (!target) {
      return HttpResponse.json({ success: false, message: 'User not found' }, { status: 404 })
    }
    target.is_active = body.is_active
    target.deactivated_at = body.is_active ? null : '2026-12-03T10:00:00.000Z'
    return HttpResponse.json({
      success: true,
      message: body.is_active ? 'User reactivated successfully' : 'User deactivated successfully',
      data: { ...target },
      meta: null,
    })
  }),

  http.get('*/api/v1/notifications', ({ request }) => {
    const url = new URL(request.url)
    const unreadOnly = url.searchParams.get('unread_only') === 'true'
    const unreadCount = mockNotifications.filter((item) => !item.is_read).length
    const list = unreadOnly ? mockNotifications.filter((item) => !item.is_read) : mockNotifications

    return HttpResponse.json({
      success: true,
      message: 'Notifications retrieved successfully',
      data: list,
      meta: {
        per_page: 15,
        next_cursor: null,
        prev_cursor: null,
        has_next_page: false,
        unread_count: unreadCount,
      },
    })
  }),

  http.patch('*/api/v1/notifications/read-all', () => {
    let markedCount = 0
    mockNotifications = mockNotifications.map((item) => {
      if (!item.is_read) {
        markedCount += 1
        return { ...item, is_read: true, read_at: '2026-12-03T11:00:00.000Z' }
      }
      return item
    })
    return HttpResponse.json({
      success: true,
      message: 'All notifications marked as read',
      data: { marked_count: markedCount },
      meta: null,
    })
  }),

  http.patch('*/api/v1/notifications/:id/read', ({ params }) => {
    const targetId = String(params.id)
    const target = mockNotifications.find((item) => item.id === targetId)
    if (!target) {
      return HttpResponse.json(
        { success: false, message: 'Notification not found' },
        { status: 404 }
      )
    }
    target.is_read = true
    target.read_at = '2026-12-03T11:00:00.000Z'
    return HttpResponse.json({
      success: true,
      message: 'Notification marked as read',
      data: { ...target },
      meta: null,
    })
  }),

  http.get('*/api/v1/projects', () => {
    return HttpResponse.json({
      success: true,
      message: 'Data retrieved successfully',
      data: [
        {
          id: 1,
          name: 'Proyek Alpha',
          description: 'Deskripsi proyek alpha',
          created_at: '2026-11-01',
          tasks_count: 3,
        },
      ],
      meta: { total: 1, current_page: 1, per_page: 15, last_page: 1, has_next_page: false },
    })
  }),

  http.get('*/api/v1/tasks', () => {
    return HttpResponse.json({
      success: true,
      message: 'Data retrieved successfully',
      data: mockTasks,
      meta: {
        total: mockTasks.length,
        current_page: 1,
        per_page: 15,
        last_page: 1,
        has_next_page: false,
      },
    })
  }),

  http.patch('*/api/v1/tasks/:id/status', async ({ params, request }) => {
    const { id } = params
    const body = (await request.json()) as { status: string }

    if (id === '999') {
      return HttpResponse.json(
        { message: 'Konflik konkurensi: status tugas telah diubah oleh pengguna lain.' },
        { status: 409 }
      )
    }

    const task = mockTasks.find((t) => t.id === Number(id))
    if (task) {
      task.status = body.status
    }

    return HttpResponse.json({
      success: true,
      message: 'Task status modified successfully',
      data: {
        id: Number(id),
        project_id: 1,
        title: 'Tugas Diperbarui',
        status: body.status,
      },
    })
  }),
]
