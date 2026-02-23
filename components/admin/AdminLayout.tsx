'use client'

import { useState, useEffect } from 'react'
import { AdminSidebar } from './AdminSidebar'
import { useAdminAuth } from '@/lib/context/AdminAuthContext'
import AdminChatPanel from '@/components/AdminChatbot '
import { MessageSquare, X } from 'lucide-react'

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [chatOpen, setChatOpen]       = useState(false)
  const [totalUnread, setTotalUnread] = useState(0)
  const { isAuthenticated, loading }  = useAdminAuth()

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setSidebarOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [sidebarOpen])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-600">Unauthorized Access</div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-30 w-64',
          'transform transition-transform duration-200 ease-in-out',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          'md:sticky md:top-0 md:h-screen md:translate-x-0 md:flex md:flex-col md:shrink-0',
        ].join(' ')}
      >
        <AdminSidebar onClose={() => setSidebarOpen(false)} />
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0">

        {/* Mobile top bar */}
        <header className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 py-3 bg-white border-b border-gray-200 md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500"
            aria-label="Open sidebar"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-lg font-semibold truncate">🌴 TravelAdmin</h1>
          <div className="w-9" /> {/* spacer to center title */}
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-8">
          {children}
        </main>
      </div>

      {/* ── Floating chat widget — bottom-right corner (always mounted) ── */}

      {/* Floating toggle button */}
      <button
        onClick={() => setChatOpen(v => !v)}
        aria-label="Toggle live chat"
        style={{
          position: 'fixed',
          bottom: '28px',
          right: '24px',
          zIndex: 9998,
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 28px rgba(14,165,233,0.55)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.08)'
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'
        }}
      >
        {chatOpen
          ? <X size={22} color="#fff" />
          : <MessageSquare size={22} color="#fff" />
        }
        {/* Unread badge on the button */}
        {totalUnread > 0 && !chatOpen && (
          <span style={{
            position: 'absolute',
            top: '2px',
            right: '2px',
            minWidth: '18px',
            height: '18px',
            borderRadius: '999px',
            background: '#ef4444',
            border: '2px solid #fff',
            color: '#fff',
            fontSize: '9px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 3px',
          }}>
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}
      </button>

      {/* Chat panel popup — always mounted, toggled with visibility */}
      <div
        style={{
          position: 'fixed',
          bottom: '96px',
          right: '24px',
          zIndex: 9997,
          width: '420px',
          maxWidth: 'calc(100vw - 32px)',
          // Use vh-based height so it never overflows the screen
          height: 'min(600px, calc(100vh - 130px))',
          borderRadius: '20px',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
          background: '#fff',
          // Use grid so the inner panel fills exactly 100% of remaining space
          display: 'grid',
          gridTemplateRows: '1fr',
          opacity: chatOpen ? 1 : 0,
          pointerEvents: chatOpen ? 'all' : 'none',
          transform: chatOpen ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.96)',
          transition: 'opacity 0.22s ease, transform 0.22s ease',
        }}
      >
        {/* AdminChatPanel fills the entire popup — it has its own header */}
        <div style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <AdminChatPanel onUnreadChange={setTotalUnread} />
        </div>
      </div>

    </div>
  )
}