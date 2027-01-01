import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import { authService } from '../services/authService'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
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
    setUser(response.user)
  }, [])

  const login = useCallback(async (fields) => acceptSession(await authService.login(fields)), [acceptSession])
  const register = useCallback((fields) => authService.register(fields), [])
  const verifyEmail = useCallback(async (fields) => acceptSession(await authService.verifyEmail(fields)), [acceptSession])
  const resendVerification = useCallback((fields) => authService.resendVerification(fields), [])
  const logout = useCallback(async () => {
    try {
      if (sessionStorage.getItem('jobtrack_token')) await authService.logout()
    } finally {
      sessionStorage.removeItem('jobtrack_token')
      setUser(null)
    }
  }, [])

  const value = useMemo(() => ({ user, loading, login, register, verifyEmail, resendVerification, logout }), [user, loading, login, register, verifyEmail, resendVerification, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
