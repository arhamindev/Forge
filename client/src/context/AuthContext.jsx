import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/auth.js'

const AuthContext = createContext(null)

const OFFLINE_MESSAGE = 'The FORGE account service is not reachable right now. Check your connection and try again.'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')
  const [bootError, setBootError] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [authView, setAuthView] = useState('login')

  const refreshUser = useCallback(async () => {
    setStatus('loading')
    try {
      const data = await authApi.me()
      setUser(data?.user ?? null)
      setBootError('')
      setStatus('ready')
      return data?.user ?? null
    } catch (error) {
      setBootError(error?.message || OFFLINE_MESSAGE)
      setStatus('error')
      return null
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    authApi.me(controller.signal)
      .then((data) => {
        if (!active) return
        setUser(data?.user ?? null)
        setBootError('')
        setStatus('ready')
      })
      .catch((error) => {
        if (!active || error?.name === 'AbortError') return
        setBootError(error?.message || OFFLINE_MESSAGE)
        setStatus('error')
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const openAuth = useCallback((view = 'login') => {
    setAuthView(view)
    setAccountOpen(true)
  }, [])
  const openAccount = useCallback(() => setAccountOpen(true), [])
  const closeAccount = useCallback(() => setAccountOpen(false), [])

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials)
    setUser(data.user)
    setBootError('')
    setStatus('ready')
    return data.user
  }, [])

  const register = useCallback(async (payload) => {
    const data = await authApi.register(payload)
    setUser(data.user)
    setBootError('')
    setStatus('ready')
    return data.user
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
  }, [])

  const updateProfile = useCallback(async (payload) => {
    const data = await authApi.updateProfile(payload)
    setUser(data.user)
    return data.user
  }, [])

  const applyUser = useCallback((nextUser) => {
    if (nextUser) setUser(nextUser)
  }, [])

  const value = useMemo(() => ({
    user,
    status,
    bootError,
    accountOpen,
    authView,
    openAuth,
    openAccount,
    closeAccount,
    setAuthView,
    refreshUser,
    login,
    register,
    logout,
    updateProfile,
    applyUser,
  }), [user, status, bootError, accountOpen, authView, openAuth, openAccount, closeAccount, refreshUser, login, register, logout, updateProfile, applyUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
