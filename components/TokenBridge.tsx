'use client'

import { useEffect } from 'react'

/**
 * This component bridges the gap between localStorage (where Sanctum token lives)
 * and Next.js middleware (which can only read cookies/headers).
 * 
 * It syncs the auth_token from localStorage → cookie so middleware can protect routes.
 * Place this inside your root layout, inside AuthProvider.
 */
export function TokenBridge() {
  useEffect(() => {
    const syncToken = () => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        // Set a JS-accessible cookie (not httpOnly) so middleware can read it
        document.cookie = `auth_token=${token}; path=/; max-age=86400; SameSite=Lax`
      } else {
        // Clear the cookie if no token
        document.cookie = 'auth_token=; path=/; max-age=0'
      }
    }

    // Sync on mount
    syncToken()

    // Also sync when storage changes (e.g. login/logout in another tab)
    window.addEventListener('storage', syncToken)
    return () => window.removeEventListener('storage', syncToken)
  }, [])

  return null
}