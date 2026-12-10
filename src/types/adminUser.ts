export type UserRole = 'admin' | 'member'

export type UserStatusFilter = 'active' | 'inactive'

export interface AdminUser {
  id: number
  name: string
  email: string
  avatar_url: string | null
  is_active: boolean
  is_oauth_user: boolean
  has_local_password: boolean
  roles: UserRole[]
  last_login_at: string | null
  deactivated_at: string | null
  created_at: string
}

export interface FetchAdminUsersParams {
  search?: string
  role?: UserRole
  status?: UserStatusFilter
  per_page?: number
  page?: number
}

export interface ChangeUserRolePayload {
  role: UserRole
}

export interface ChangeUserStatusPayload {
  is_active: boolean
}
