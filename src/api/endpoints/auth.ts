import { apiClient } from '@/api/client'
import type { ApiResponse } from '@/types/api'
import type {
  AuthData,
  ChangePasswordData,
  ChangePasswordPayload,
  LoginPayload,
  ModifyProfileJsonPayload,
  RegisterPayload,
  User,
} from '@/types/auth'

export async function loginApi(payload: LoginPayload): Promise<ApiResponse<AuthData>> {
  const response = await apiClient.post<ApiResponse<AuthData>>('/auth/login', payload)
  return response.data
}

export async function registerApi(payload: RegisterPayload): Promise<ApiResponse<AuthData>> {
  const response = await apiClient.post<ApiResponse<AuthData>>('/auth/register', payload)
  return response.data
}

export async function logoutApi(): Promise<ApiResponse<null>> {
  const response = await apiClient.post<ApiResponse<null>>('/auth/logout')
  return response.data
}

export interface ProfileData {
  user: User
  roles: string[]
  permissions: unknown[]
}

export async function getMeApi(): Promise<ApiResponse<ProfileData>> {
  const response = await apiClient.get<ApiResponse<ProfileData>>('/auth/me')
  return response.data
}

export async function modifyProfileApi(
  payload: ModifyProfileJsonPayload | FormData
): Promise<ApiResponse<ProfileData>> {
  if (payload instanceof FormData) {
    if (!payload.has('_method')) {
      payload.append('_method', 'PUT')
    }
    const response = await apiClient.post<ApiResponse<ProfileData>>('/auth/profile', payload)
    return response.data
  }

  const response = await apiClient.put<ApiResponse<ProfileData>>('/auth/profile', payload)
  return response.data
}

export async function changePasswordApi(
  payload: ChangePasswordPayload
): Promise<ApiResponse<ChangePasswordData>> {
  const response = await apiClient.put<ApiResponse<ChangePasswordData>>('/auth/password', payload)
  return response.data
}

export interface OAuthRedirectData {
  redirect_url: string
  url?: string
}

export async function getOAuthRedirectUrl(
  provider: 'google' | 'github'
): Promise<ApiResponse<OAuthRedirectData>> {
  const response = await apiClient.get<ApiResponse<OAuthRedirectData>>(
    `/oauth/${provider}/redirect`
  )
  return response.data
}

export interface LinkOAuthPayload {
  token?: string
  access_token?: string
}

export async function linkOAuthProviderApi(
  provider: 'google' | 'github',
  payload?: LinkOAuthPayload
): Promise<ApiResponse<{ user: User }>> {
  const response = await apiClient.post<ApiResponse<{ user: User }>>(
    `/oauth/${provider}/link`,
    payload
  )
  return response.data
}
