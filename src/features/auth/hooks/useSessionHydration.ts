import { useEffect } from 'react'
import { getMeApi } from '@/api/endpoints/auth'
import { useAuthStore } from '@/stores/authStore'

export function useSessionHydration() {
  const token = useAuthStore((state) => state.token)
  const user = useAuthStore((state) => state.user)
  const setUser = useAuthStore((state) => state.setUser)
  const setHydrated = useAuthStore((state) => state.setHydrated)

  useEffect(() => {
    if (!token || user) {
      setHydrated(true)
      return
    }

    let isCancelled = false

    getMeApi()
      .then((res) => {
        if (isCancelled) return
        setUser({
          ...res.data.user,
          roles: res.data.roles ?? res.data.user.roles,
        })
      })
      .catch(() => {
        if (isCancelled) return
        setHydrated(true)
      })

    return () => {
      isCancelled = true
    }
  }, [token, user, setUser, setHydrated])
}
