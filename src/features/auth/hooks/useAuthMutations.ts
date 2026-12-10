import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  changePasswordApi,
  getMeApi,
  linkOAuthProviderApi,
  loginApi,
  logoutApi,
  modifyProfileApi,
  registerApi,
  type LinkOAuthPayload,
} from '@/api/endpoints/auth'
import { useAuthStore } from '@/stores/authStore'
import { useToastStore } from '@/stores/toastStore'
import type {
  ChangePasswordPayload,
  LoginPayload,
  ModifyProfileJsonPayload,
  RegisterPayload,
} from '@/types/auth'

export function useAuthMutations() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { user, setAuth, setUser, clearAuth } = useAuthStore()

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => loginApi(payload),
    onSuccess: async (res) => {
      setAuth(res.data.user, res.data.token)
      try {
        const profile = await getMeApi()
        setUser({
          ...profile.data.user,
          roles: profile.data.roles ?? profile.data.user.roles,
        })
      } catch {
        setUser(res.data.user)
      }
      queryClient.clear()
      navigate({ to: '/projects' })
    },
  })

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterPayload) => registerApi(payload),
    onSuccess: (res) => {
      setAuth(res.data.user, res.data.token)
      queryClient.clear()
      navigate({ to: '/projects' })
    },
  })

  const logoutMutation = useMutation({
    mutationFn: () => logoutApi(),
    onSettled: () => {
      clearAuth()
      queryClient.clear()
      navigate({ to: '/login' })
    },
  })

  const modifyProfileMutation = useMutation({
    mutationFn: (payload: ModifyProfileJsonPayload | FormData) => modifyProfileApi(payload),
    onSuccess: (res) => {
      setUser({
        ...res.data.user,
        roles: res.data.roles ?? res.data.user.roles,
      })
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      useToastStore.getState().showToast({
        type: 'success',
        message: 'Profil akun berhasil disimpan.',
      })
    },
  })

  const changePasswordMutation = useMutation({
    mutationFn: (payload: ChangePasswordPayload) => changePasswordApi(payload),
    onSuccess: (res) => {
      if (user) {
        setUser({
          ...user,
          has_local_password: res.data.has_local_password,
        })
      }
      queryClient.invalidateQueries({ queryKey: ['me'] })
      const revokedCount = res.data.revoked_other_sessions
      useToastStore.getState().showToast({
        type: 'success',
        message:
          revokedCount > 0
            ? `Kata sandi berhasil disimpan. ${revokedCount} sesi perangkat lain telah dicabut.`
            : 'Kata sandi berhasil disimpan.',
      })
    },
  })

  const linkOAuthMutation = useMutation({
    mutationFn: ({
      provider,
      payload,
    }: {
      provider: 'google' | 'github'
      payload?: LinkOAuthPayload
    }) => linkOAuthProviderApi(provider, payload),
    onSuccess: (res, vars) => {
      if (res.data?.user) {
        setUser(res.data.user)
      }
      useToastStore.getState().showToast({
        type: 'success',
        message: `Akun ${vars.provider === 'google' ? 'Google' : 'GitHub'} berhasil ditautkan.`,
      })
      queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })

  return {
    loginMutation,
    registerMutation,
    logoutMutation,
    modifyProfileMutation,
    changePasswordMutation,
    linkOAuthMutation,
  }
}
