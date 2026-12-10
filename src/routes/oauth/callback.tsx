import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import axios from 'axios'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { getMeApi } from '@/api/endpoints/auth'

export const Route = createFileRoute('/oauth/callback')({
  component: OAuthCallbackPage,
})

function OAuthCallbackPage() {
  const navigate = useNavigate()
  const { setAuth, setToken, clearAuth } = useAuthStore()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    let isCancelled = false

    async function completeOAuth(authToken: string) {
      try {
        setToken(authToken)
        const profile = await getMeApi()
        if (isCancelled) return
        setAuth(
          {
            ...profile.data.user,
            roles: profile.data.roles ?? profile.data.user.roles,
          },
          authToken
        )
        navigate({ to: '/projects' })
      } catch (err) {
        if (isCancelled) return
        clearAuth()
        const isDeactivated =
          axios.isAxiosError(err) &&
          err.response?.status === 403 &&
          Boolean(err.response?.data?.errors?.account)
        navigate({
          to: '/login',
          search: {
            error: isDeactivated ? 'account_deactivated' : 'oauth_failed',
          },
        })
      }
    }

    if (token) {
      completeOAuth(token)
    } else {
      navigate({ to: '/login', search: { error: 'oauth_failed' } })
    }

    return () => {
      isCancelled = true
    }
  }, [navigate, setAuth, setToken, clearAuth])

  return (
    <div className="flex flex-col items-center justify-center py-24 space-y-4">
      <Loader2 className="w-8 h-8 text-primary animate-spin" />
      <p className="text-sm font-medium text-foreground-muted">Menyelesaikan autentikasi akun...</p>
    </div>
  )
}
