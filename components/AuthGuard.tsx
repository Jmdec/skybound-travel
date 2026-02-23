'use client'

import { useState, cloneElement, ReactElement } from 'react'
import { useAuth } from '@/lib/context/AuthContext'
import { LoginModal } from './LoginModal'
import { RegisterModal } from './RegisterModal'

interface AuthGuardProps {
  children: ReactElement<{ onClick?: (e: React.MouseEvent) => void; disabled?: boolean }>
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)

  const handleClick = (originalOnClick?: (e: React.MouseEvent) => void) => (e: React.MouseEvent) => {
    e.stopPropagation()

    if (isLoading) {
      e.preventDefault()
      return
    }

    if (!isAuthenticated) {
      e.preventDefault()
      setShowLogin(true)
      return
    }

    originalOnClick?.(e)
  }

  const enhancedChild = cloneElement(children, {
    onClick: handleClick(children.props.onClick),
    disabled: isLoading || children.props.disabled,
  })

  return (
    <>
      {enhancedChild}

      <LoginModal
        open={showLogin}
        onOpenChange={setShowLogin}
        onSwitchToRegister={() => {
          setShowLogin(false)
          setShowRegister(true)
        }}
      />

      <RegisterModal
        open={showRegister}
        onOpenChange={setShowRegister}
        onSwitchToLogin={() => {
          setShowRegister(false)
          setShowLogin(true)
        }}
      />
    </>
  )
}