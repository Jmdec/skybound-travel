'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAdminAuth } from '@/lib/context/AdminAuthContext'

interface AdminSidebarProps {
  onClose?: () => void
}

const menuItems = [
  { href: '/admin',              label: 'Dashboard',    icon: '🏠', desc: 'Overview' },
  { href: '/admin/bookings',     label: 'Bookings',     icon: '✈️', desc: 'Manage reservations' },
  { href: '/admin/destinations', label: 'Destinations', icon: '🗺️', desc: 'Explore places' },
  { href: '/admin/packages',     label: 'Packages',     icon: '🧳', desc: 'Travel bundles' },
  { href: '/admin/promotions',   label: 'Promotions',   icon: '🎟️', desc: 'Deals & offers' },
   { href: '/admin/promo-booking',   label: 'Promotion Booking',   icon: '🎟️', desc: 'Deals & offers' },
]

export function AdminSidebar({ onClose }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, user } = useAdminAuth()

  const isActive = (href: string) => pathname === href

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

        .sidebar-root {
          font-family: 'DM Sans', sans-serif;
          background: linear-gradient(180deg, #0c4a6e 0%, #065f46 100%);
          display: flex;
          flex-direction: column;
          height: 100%;
          position: relative;
          overflow: hidden;
        }

        /* subtle dot-grid texture */
        .sidebar-root::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 20px 20px;
          pointer-events: none;
        }

        /* glowing orb top-right */
        .sidebar-orb {
          position: absolute;
          top: -60px;
          right: -60px;
          width: 180px;
          height: 180px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(56,189,248,0.25) 0%, transparent 70%);
          pointer-events: none;
        }

        /* glowing orb bottom-left */
        .sidebar-orb-2 {
          position: absolute;
          bottom: 80px;
          left: -60px;
          width: 160px;
          height: 160px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(52,211,153,0.2) 0%, transparent 70%);
          pointer-events: none;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 14px;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.15s ease;
          text-decoration: none;
          position: relative;
          overflow: hidden;
        }
        .nav-item:hover {
          background: rgba(255,255,255,0.1);
          transform: translateX(3px);
        }
        .nav-item.active {
          background: rgba(255,255,255,0.15);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.2), 0 4px 12px rgba(0,0,0,0.15);
        }
        .nav-item.active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 20%;
          height: 60%;
          width: 3px;
          border-radius: 0 4px 4px 0;
          background: linear-gradient(180deg, #38bdf8, #34d399);
        }

        .nav-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          flex-shrink: 0;
          background: rgba(255,255,255,0.1);
          transition: background 0.2s ease;
        }
        .nav-item.active .nav-icon {
          background: rgba(255,255,255,0.2);
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 14px;
          cursor: pointer;
          transition: background 0.2s ease;
          background: none;
          border: none;
          width: 100%;
          color: rgba(255,255,255,0.55);
        }
        .logout-btn:hover {
          background: rgba(239,68,68,0.15);
          color: #fca5a5;
        }

        .avatar-ring {
          background: linear-gradient(135deg, #38bdf8, #34d399);
          padding: 2px;
          border-radius: 50%;
          display: inline-flex;
        }
        .avatar-inner {
          background: #0c4a6e;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          font-weight: 600;
          color: white;
        }

        .brand-title {
          font-family: 'Playfair Display', serif;
        }

        .divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
          margin: 8px 0;
        }
      `}</style>

      <div className="sidebar-root">
        <div className="sidebar-orb" />
        <div className="sidebar-orb-2" />

        <div className="relative z-10 flex flex-col h-full p-4">

          {/* ── Brand ── */}
          <div className="flex items-center justify-between mb-6 px-2 pt-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🌴</span>
                <h1 className="brand-title text-white text-xl font-bold leading-none">TravelAdmin</h1>
              </div>
              <p className="text-xs text-sky-300 mt-1 ml-9 font-medium tracking-wide uppercase">Management Console</p>
            </div>
            {/* Mobile close button */}
            {onClose && (
              <button
                onClick={onClose}
                className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors text-lg"
              >
                ✕
              </button>
            )}
          </div>

          <div className="divider" />

          {/* ── Navigation ── */}
          <nav className="flex-1 space-y-1 mt-2">
            {menuItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`nav-item ${active ? 'active' : ''}`}
                >
                  <div className="nav-icon">{item.icon}</div>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold leading-none ${active ? 'text-white' : 'text-white/75'}`}>
                      {item.label}
                    </p>
                    <p className={`text-xs mt-0.5 ${active ? 'text-sky-200' : 'text-white/35'}`}>
                      {item.desc}
                    </p>
                  </div>
                </Link>
              )
            })}
          </nav>

          <div className="divider" />

          {/* ── User Profile ── */}
          <div className="mt-3 mb-2 px-2 flex items-center gap-3">
            <div className="avatar-ring">
              <div className="avatar-inner">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-semibold truncate leading-none">{user?.name || 'Admin'}</p>
              <p className="text-white/40 text-xs mt-0.5 truncate">{user?.email || 'Administrator'}</p>
            </div>
          </div>

          {/* ── Logout ── */}
          <button onClick={handleLogout} className="logout-btn mt-1">
            <div className="nav-icon" style={{ background: 'rgba(239,68,68,0.15)' }}>🚪</div>
            <span className="text-sm font-medium">Sign Out</span>
          </button>

        </div>
      </div>
    </>
  )
}