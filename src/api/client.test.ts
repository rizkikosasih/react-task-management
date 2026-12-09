import { describe, it, expect, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { apiClient } from '@/api/client'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'

describe('apiClient Interceptors', () => {
  beforeEach(() => {
    useToastStore.getState().hideToast()
    useAuthStore.setState({
      user: {
        id: 1,
        name: 'Rizki Kosasih',
        email: 'rizki@example.com',
        roles: ['admin'],
      },
      token: 'active-token',
      isHydrated: true,
    })
  })

  it('triggers toast with remaining retry seconds on 429 response', async () => {
    server.use(
      http.get('*/api/v1/test-throttle', () => {
        return new HttpResponse(
          JSON.stringify({
            success: false,
            message: 'Terlalu banyak permintaan. Silakan coba beberapa saat lagi.',
            errors: null,
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Retry-After': '45',
            },
          }
        )
      })
    )

    await expect(apiClient.get('/test-throttle')).rejects.toThrow()

    const toast = useToastStore.getState().toast
    expect(toast).not.toBeNull()
    expect(toast?.type).toBe('error')
    expect(toast?.message).toContain('45 detik')
  })

  it('triggers toast with backend message when retry-after header is missing', async () => {
    server.use(
      http.get('*/api/v1/test-throttle-no-header', () => {
        return new HttpResponse(
          JSON.stringify({
            success: false,
            message: 'Limit request terlampaui.',
            errors: null,
          }),
          {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        )
      })
    )

    await expect(apiClient.get('/test-throttle-no-header')).rejects.toThrow()

    const toast = useToastStore.getState().toast
    expect(toast).not.toBeNull()
    expect(toast?.type).toBe('error')
    expect(toast?.message).toBe('Limit request terlampaui.')
  })

  it('does not trigger toast on 400 bad request', async () => {
    server.use(
      http.get('*/api/v1/test-bad-request', () => {
        return new HttpResponse(
          JSON.stringify({
            success: false,
            message: 'Parameter salah.',
            errors: null,
          }),
          {
            status: 400,
            headers: {
              'Content-Type': 'application/json',
            },
          }
        )
      })
    )

    await expect(apiClient.get('/test-bad-request')).rejects.toThrow()

    expect(useToastStore.getState().toast).toBeNull()
  })

  it('strips Content-Type header when sending FormData payload', async () => {
    let capturedContentType: string | null = null

    server.use(
      http.post('*/api/v1/test-upload', ({ request }) => {
        capturedContentType = request.headers.get('content-type')
        return HttpResponse.json({ success: true, message: 'OK', data: null })
      })
    )

    const formData = new FormData()
    formData.append('name', 'Budi')
    await apiClient.post('/test-upload', formData)

    expect(capturedContentType).not.toBe('application/json')
    expect(String(capturedContentType)).toContain('multipart/form-data')
  })

  it('clears auth and triggers error toast on 401 outside /auth/login', async () => {
    server.use(
      http.get('*/api/v1/projects', () => {
        return HttpResponse.json(
          {
            success: false,
            message: 'Unauthenticated.',
            errors: null,
          },
          { status: 401 }
        )
      })
    )

    await expect(apiClient.get('/projects')).rejects.toThrow()

    expect(useAuthStore.getState().token).toBeNull()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useToastStore.getState().toast?.type).toBe('error')
    expect(useToastStore.getState().toast?.message).toBe('Unauthenticated.')
  })

  it('does not clear auth or trigger global toast on 401 from /auth/login', async () => {
    server.use(
      http.post('*/api/v1/auth/login', () => {
        return HttpResponse.json(
          {
            success: false,
            message: 'Invalid credentials',
            errors: null,
          },
          { status: 401 }
        )
      })
    )

    await expect(
      apiClient.post('/auth/login', { email: 'a@b.com', password: 'wrong' })
    ).rejects.toThrow()

    expect(useAuthStore.getState().token).toBe('active-token')
    expect(useToastStore.getState().toast).toBeNull()
  })

  it('clears auth and triggers error toast on 403 with errors.account', async () => {
    server.use(
      http.get('*/api/v1/projects', () => {
        return HttpResponse.json(
          {
            success: false,
            message: 'Akun Anda telah dinonaktifkan. Hubungi administrator.',
            errors: {
              account: ['Akun berstatus nonaktif.'],
            },
          },
          { status: 403 }
        )
      })
    )

    await expect(apiClient.get('/projects')).rejects.toThrow()

    expect(useAuthStore.getState().token).toBeNull()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useToastStore.getState().toast?.type).toBe('error')
    expect(useToastStore.getState().toast?.message).toBe(
      'Akun Anda telah dinonaktifkan. Hubungi administrator.'
    )
  })

  it('does not clear auth on 403 without errors.account', async () => {
    server.use(
      http.get('*/api/v1/admin/users', () => {
        return HttpResponse.json(
          {
            success: false,
            message: 'You do not have the required permissions.',
            errors: null,
          },
          { status: 403 }
        )
      })
    )

    await expect(apiClient.get('/admin/users')).rejects.toThrow()

    expect(useAuthStore.getState().token).toBe('active-token')
    expect(useToastStore.getState().toast).toBeNull()
  })
})
