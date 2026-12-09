import axios from 'axios'
import type { ApiErrorResponse } from '@/types/api'

function getFirstFieldError(errors: Record<string, string[]> | null | undefined): string | null {
  if (!errors || typeof errors !== 'object') {
    return null
  }

  for (const value of Object.values(errors)) {
    if (Array.isArray(value)) {
      const firstMessage = value.find((item) => typeof item === 'string' && item.trim() !== '')
      if (firstMessage) {
        return firstMessage
      }
    }
  }

  return null
}

export function extractApiErrorMessage(
  error: unknown,
  fallbackMessage = 'Terjadi kesalahan saat memproses permintaan.'
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Partial<ApiErrorResponse> | undefined
    const firstFieldError = getFirstFieldError(data?.errors)
    const message = typeof data?.message === 'string' ? data.message.trim() : ''

    if (message === 'The given data was invalid.' && firstFieldError) {
      return firstFieldError
    }

    if (message !== '') {
      return message
    }

    if (firstFieldError) {
      return firstFieldError
    }

    return fallbackMessage
  }

  if (error instanceof Error && error.message.trim() !== '') {
    return error.message
  }

  return fallbackMessage
}

export function extractFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error)) {
    return {}
  }

  const data = error.response?.data as { errors?: unknown } | undefined
  const errors = data?.errors

  if (!errors || typeof errors !== 'object') {
    return {}
  }

  const fieldErrors: Record<string, string> = {}

  for (const [field, messages] of Object.entries(errors as Record<string, unknown>)) {
    if (Array.isArray(messages)) {
      const firstMessage = messages.find(
        (item): item is string => typeof item === 'string' && item.trim() !== ''
      )
      if (firstMessage) {
        fieldErrors[field] = firstMessage
      }
    } else if (typeof messages === 'string' && messages.trim() !== '') {
      fieldErrors[field] = messages
    }
  }

  return fieldErrors
}
