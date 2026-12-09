import { z } from 'zod'

export const passwordPolicySchema = z
  .string()
  .min(8, 'Kata sandi minimal 8 karakter')
  .max(128, 'Kata sandi maksimal 128 karakter')
  .refine((val) => /\p{L}/u.test(val), 'Kata sandi wajib memuat huruf')
  .refine((val) => /\p{N}/u.test(val), 'Kata sandi wajib memuat angka')
  .refine((val) => /[\p{P}\p{S}]/u.test(val), 'Kata sandi wajib memuat simbol')

function hasControlOrWhitespace(value: string): boolean {
  if (/\s/.test(value)) {
    return true
  }
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code < 32 || code === 127) {
      return true
    }
  }
  return false
}

export function validateExternalAvatarUrl(value: string): string | null {
  const trimmed = value.trim()
  if (trimmed === '') {
    return null
  }
  if (trimmed.length > 2048) {
    return 'URL avatar maksimal 2048 karakter.'
  }
  if (hasControlOrWhitespace(trimmed)) {
    return 'URL avatar tidak boleh mengandung spasi atau karakter kontrol.'
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:' || !parsed.hostname) {
      return 'URL avatar wajib menggunakan skema https:// yang valid.'
    }
    return null
  } catch {
    return 'URL avatar wajib menggunakan skema https:// yang valid.'
  }
}

export const ALLOWED_AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_AVATAR_FILE_BYTES = 2 * 1024 * 1024

export function validateAvatarFile(file: File): string | null {
  if (
    !ALLOWED_AVATAR_MIME_TYPES.includes(file.type as (typeof ALLOWED_AVATAR_MIME_TYPES)[number])
  ) {
    return 'Format berkas avatar harus berupa JPEG, PNG, atau WebP.'
  }
  if (file.size > MAX_AVATAR_FILE_BYTES) {
    return 'Ukuran berkas avatar maksimal 2 MB.'
  }
  return null
}
