import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'
import type { ApiErrorResponse } from '@/types/api'
import { extractApiErrorMessage } from '@/utils/apiError'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8101/api/v1',
  adapter: 'fetch',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  if (config.data instanceof FormData) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Content-Type')
    } else {
      delete config.headers['Content-Type']
    }
  }

  if (config.method?.toLowerCase() === 'post' && !config.headers['X-Idempotency-Key']) {
    config.headers['X-Idempotency-Key'] = crypto.randomUUID()
  }

  return config
})

function extractHeaderValue(headers: unknown, key: string): string | undefined {
  if (!headers) return undefined
  if (typeof (headers as { get?: unknown }).get === 'function') {
    const val = (headers as { get: (name: string) => string | null }).get(key)
    return val ?? undefined
  }
  const record = headers as Record<string, unknown>
  const lowerKey = key.toLowerCase()
  if (record[lowerKey] !== undefined) {
    return String(record[lowerKey])
  }
  if (record[key] !== undefined) {
    return String(record[key])
  }
  return undefined
}

function isAccountDeactivatedResponse(status: number | undefined, data: unknown): boolean {
  if (status !== 403 || !data || typeof data !== 'object') {
    return false
  }
  const errorData = data as Partial<ApiErrorResponse>
  return Boolean(
    errorData.errors &&
    typeof errorData.errors === 'object' &&
    'account' in errorData.errors &&
    errorData.errors.account
  )
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const requestUrl = error.config?.url ?? ''

      if (status === 429) {
        const retryHeader = extractHeaderValue(error.response?.headers, 'retry-after')
        const retrySeconds = retryHeader ? Number.parseInt(retryHeader, 10) : null
        const backendMessage = error.response?.data?.message
        const displayMessage =
          Number.isFinite(retrySeconds) && (retrySeconds as number) > 0
            ? `Batas frekuensi permintaan tercapai. Silakan coba kembali dalam ${retrySeconds} detik.`
            : backendMessage || 'Terlalu banyak permintaan. Silakan coba beberapa saat lagi.'

        const toastDuration =
          Number.isFinite(retrySeconds) && (retrySeconds as number) > 0
            ? Math.max((retrySeconds as number) * 1000, 5000)
            : 5000

        useToastStore.getState().showToast({
          type: 'error',
          message: displayMessage,
          duration: toastDuration,
        })
      } else if (
        (status === 401 && !requestUrl.includes('/auth/login')) ||
        isAccountDeactivatedResponse(status, error.response?.data)
      ) {
        useAuthStore.getState().clearAuth()
        useToastStore.getState().showToast({
          type: 'error',
          message: extractApiErrorMessage(
            error,
            status === 403
              ? 'Akun Anda telah dinonaktifkan. Hubungi administrator.'
              : 'Sesi Anda telah berakhir. Silakan masuk kembali.'
          ),
        })
      }
    }

    return Promise.reject(error)
  }
)
