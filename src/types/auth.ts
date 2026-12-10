export interface User {
  id: number
  name: string
  email: string
  avatar_url?: string | null
  is_active?: boolean
  is_oauth_user?: boolean
  has_local_password?: boolean
  roles?: string[]
  last_login_at?: string | null
  deactivated_at?: string | null
  created_at?: string
}

export interface AuthData {
  user: User
  token: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export interface ModifyProfileJsonPayload {
  name?: string
  avatar_url?: string | null
}

export interface ChangePasswordPayload {
  current_password?: string
  password: string
  password_confirmation: string
}

export interface ChangePasswordData {
  has_local_password: boolean
  revoked_other_sessions: number
}
