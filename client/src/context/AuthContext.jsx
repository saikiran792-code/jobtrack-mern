import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { authService } from '../services/authService'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [welcomeFirstLogin, setWelcomeFirstLogin] = useState(() => sessionStorage.getItem('jobtrack_welcome_first_login') === 'true')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const handleUnauthorized = () => {
      if (active) setUser(null)
    }
    window.addEventListener('jobtrack:unauthorized', handleUnauthorized)

    async function restoreSession() {
      if (!sessionStorage.getItem('jobtrack_token')) {
        if (active) setLoading(false)
        return
      }
      try {
        const response = await authService.me()
        if (active) setUser(response.user)
      } catch {
        sessionStorage.removeItem('jobtrack_token')
      } finally {
        if (active) setLoading(false)
      }
    }
    restoreSession()
    return () => {
      active = false
      window.removeEventListener('jobtrack:unauthorized', handleUnauthorized)
    }
  }, [])

  const acceptSession = useCallback((response) => {
    sessionStorage.setItem('jobtrack_token', response.token)
    const firstLogin = Boolean(response.firstLogin)
    sessionStorage.setItem('jobtrack_welcome_first_login', String(firstLogin))
    setWelcomeFirstLogin(firstLogin)
    setUser(response.user)
  }, [])

  const login = useCallback(async (fields) => acceptSession(await authService.login(fields)), [acceptSession])
  const register = useCallback(async (fields) => acceptSession(await authService.register(fields)), [acceptSession])
  const clearWelcome = useCallback(() => {
    sessionStorage.removeItem('jobtrack_welcome_first_login')
    setWelcomeFirstLogin(false)
  }, [])
  const logout = useCallback(async () => {
    try {
      if (sessionStorage.getItem('jobtrack_token')) await authService.logout()
    } finally {
      sessionStorage.removeItem('jobtrack_token')
      sessionStorage.removeItem('jobtrack_welcome_first_login')
      setUser(null)
      setWelcomeFirstLogin(false)
    }
  }, [])

  const value = useMemo(() => ({ user, loading, welcomeFirstLogin, clearWelcome, login, register, logout }), [user, loading, welcomeFirstLogin, clearWelcome, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
