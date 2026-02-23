'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

interface AdminUser {
  id: number
  name: string
  email: string
  role: 'admin' | 'super_admin'
}

interface AdminAuthContextType {
  user: AdminUser | null
  loading: boolean
  isAuthenticated: boolean
  verifyAdmin: () => Promise<void>
  logout: () => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined)

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)

  const verifyAdmin = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/auth/verify', {
        method: 'GET',
        credentials: 'include', // ✅ send cookies
        headers: { 'Content-Type': 'application/json' },
      })

      if (response.ok) {
        const data = await response.json()
        const userData = data.user

        if (userData.role === 'admin' || userData.role === 'super_admin') {
          setUser(userData)
        } else {
          setUser(null)
        }
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Admin verification error:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    verifyAdmin()
  }, [verifyAdmin])

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
    }
  }, [])

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        verifyAdmin,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider')
  }
  return context
}