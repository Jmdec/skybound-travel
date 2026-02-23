'use client'

import { useEffect, useState } from 'react'
import { useAdminAuth } from '@/lib/context/AdminAuthContext'

interface DashboardStats {
  totalBookings: number
  totalPromotions: number
  totalDestinations: number
  totalPackages: number
}

const statCards = [
  {
    key: 'totalBookings',
    label: 'Total Bookings',
    icon: '✈️',
    gradient: 'from-sky-500 to-cyan-400',
    bg: 'bg-sky-50',
    accent: 'text-sky-600',
    border: 'border-sky-100',
    shadow: 'shadow-sky-100',
  },
  {
    key: 'totalDestinations',
    label: 'Destinations',
    icon: '🗺️',
    gradient: 'from-emerald-500 to-teal-400',
    bg: 'bg-emerald-50',
    accent: 'text-emerald-600',
    border: 'border-emerald-100',
    shadow: 'shadow-emerald-100',
  },
  {
    key: 'totalPackages',
    label: 'Packages',
    icon: '🧳',
    gradient: 'from-amber-500 to-orange-400',
    bg: 'bg-amber-50',
    accent: 'text-amber-600',
    border: 'border-amber-100',
    shadow: 'shadow-amber-100',
  },
  {
    key: 'totalPromotions',
    label: 'Promotions',
    icon: '🎟️',
    gradient: 'from-violet-500 to-purple-400',
    bg: 'bg-violet-50',
    accent: 'text-violet-600',
    border: 'border-violet-100',
    shadow: 'shadow-violet-100',
  },
]

const quickLinks = [
  { label: 'New Booking', href: '/admin/bookings', icon: '➕', color: 'bg-sky-500 hover:bg-sky-600' },
  { label: 'Add Destination', href: '/admin/destinations', icon: '📍', color: 'bg-emerald-500 hover:bg-emerald-600' },
  { label: 'Create Package', href: '/admin/packages', icon: '📦', color: 'bg-amber-500 hover:bg-amber-600' },
  { label: 'Run Promotion', href: '/admin/promotions', icon: '🔖', color: 'bg-violet-500 hover:bg-violet-600' },
]

export default function AdminDashboard() {
  const { user } = useAdminAuth()
  const [stats, setStats] = useState<DashboardStats>({
    totalBookings: 0,
    totalPromotions: 0,
    totalDestinations: 0,
    totalPackages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const [bookings, promotions, destinations, packages] = await Promise.all([
        fetch('/api/admin/bookings').then((r) => r.json()),
        fetch('/api/admin/promotions').then((r) => r.json()),
        fetch('/api/admin/destinations').then((r) => r.json()),
        fetch('/api/admin/packages').then((r) => r.json()),
      ])
      setStats({
        totalBookings: bookings.data?.length ?? 0,
        totalPromotions: promotions.data?.length ?? 0,
        totalDestinations: destinations.data?.length ?? 0,
        totalPackages: packages.data?.length ?? 0,
      })
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div
      className="min-h-screen"
      style={{
        fontFamily: "'Playfair Display', 'Georgia', serif",
        background: 'linear-gradient(135deg, #f0f9ff 0%, #fefce8 50%, #f0fdf4 100%)',
      }}
    >
      {/* Google Font import via style tag */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        .stat-card { transition: transform 0.25s ease, box-shadow 0.25s ease; }
        .stat-card:hover { transform: translateY(-4px); }
        .quick-btn { transition: transform 0.15s ease, filter 0.15s ease; }
        .quick-btn:hover { transform: scale(1.04); filter: brightness(1.08); }
        .fade-in { animation: fadeUp 0.5s ease both; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .stagger-1 { animation-delay: 0.05s; }
        .stagger-2 { animation-delay: 0.1s; }
        .stagger-3 { animation-delay: 0.15s; }
        .stagger-4 { animation-delay: 0.2s; }
        .wave { font-size: 1.5rem; display: inline-block; animation: wave 2s ease-in-out; }
        @keyframes wave { 0%,100%{transform:rotate(0)} 20%{transform:rotate(20deg)} 40%{transform:rotate(-10deg)} 60%{transform:rotate(15deg)} 80%{transform:rotate(-5deg)} }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Hero Header ── */}
        <div
          className="relative rounded-3xl overflow-hidden p-8 md:p-10 fade-in"
          style={{
            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 40%, #0f766e 100%)',
            boxShadow: '0 20px 60px -10px rgba(14,165,233,0.4)',
          }}
        >
          {/* Decorative blobs */}
          <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10 blur-3xl" style={{ background: '#fde68a', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-1/3 w-48 h-48 rounded-full opacity-10 blur-2xl" style={{ background: '#a7f3d0', transform: 'translateY(30%)' }} />

          {/* Decorative emoji tiles */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-3 opacity-30 select-none pointer-events-none text-4xl">
            <span>🌴</span><span>🌊</span><span>✈️</span><span>🌏</span>
          </div>

          <div className="relative z-10">
            <p className="text-sky-200 text-sm font-medium tracking-widest uppercase mb-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Admin Console
            </p>
            <h1 className="text-white text-3xl md:text-4xl font-bold leading-tight">
              {greeting}, {user?.name?.split(' ')[0] || 'Admin'} <span className="wave">👋</span>
            </h1>
            <p className="text-sky-100 mt-2 text-base" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              Here's what's happening with your travel agency today.
            </p>

            {/* Mini date pill */}
            <div className="mt-4 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 text-white text-sm" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              <span>📅</span>
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <div
              key={card.key}
              className={`stat-card fade-in stagger-${i + 1} rounded-2xl border ${card.border} ${card.bg} ${card.shadow} shadow-lg p-5 flex flex-col gap-3`}
            >
              <div className="flex items-center justify-between">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shadow-inner"
                  style={{ background: `linear-gradient(135deg, var(--tw-gradient-stops))` }}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl bg-gradient-to-br ${card.gradient}`}>
                    {card.icon}
                  </div>
                </div>
                {!loading && (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white/80 ${card.accent}`} style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    Live
                  </span>
                )}
              </div>
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wider" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  {card.label}
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-0.5" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {loading ? (
                    <span className="inline-block w-10 h-8 bg-gray-200 rounded animate-pulse" />
                  ) : (
                    stats[card.key as keyof DashboardStats]
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Quick Actions + Info Row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Quick Actions */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 fade-in stagger-2">
            <h2 className="text-lg font-bold text-gray-800 mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
              Quick Actions
            </h2>
            <p className="text-gray-400 text-sm mb-5" style={{ fontFamily: "'DM Sans', sans-serif" }}>Jump right into common tasks</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className={`quick-btn ${link.color} text-white rounded-xl p-4 flex flex-col items-center gap-2 text-center shadow-md`}
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                  <span className="text-2xl">{link.icon}</span>
                  <span className="text-xs font-semibold leading-tight">{link.label}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Overview Panel */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 fade-in stagger-3 flex flex-col gap-4">
            <h2 className="text-lg font-bold text-gray-800" style={{ fontFamily: "'Playfair Display', serif" }}>
              Overview
            </h2>
            <div className="space-y-3 flex-1">
              {[
                { label: 'Active Packages', value: loading ? '—' : stats.totalPackages, icon: '🧳' },
                { label: 'Live Promotions', value: loading ? '—' : stats.totalPromotions, icon: '🎟️' },
                { label: 'Destinations Listed', value: loading ? '—' : stats.totalDestinations, icon: '🗺️' },
                { label: 'Total Bookings', value: loading ? '—' : stats.totalBookings, icon: '✈️' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{row.icon}</span>
                    <span className="text-sm text-gray-600" style={{ fontFamily: "'DM Sans', sans-serif" }}>{row.label}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-800" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    {loading ? (
                      <span className="inline-block w-6 h-4 bg-gray-200 rounded animate-pulse" />
                    ) : row.value}
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={fetchStats}
              className="w-full mt-2 py-2 rounded-xl border border-gray-200 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors flex items-center justify-center gap-2"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              <span>🔄</span> Refresh Stats
            </button>
          </div>
        </div>

        {/* ── Destination Inspiration Banner ── */}
        <div
          className="fade-in rounded-2xl overflow-hidden relative p-6 md:p-8 flex items-center justify-between gap-6"
          style={{
            background: 'linear-gradient(120deg, #065f46 0%, #0f766e 50%, #0e7490 100%)',
            boxShadow: '0 10px 40px -8px rgba(6,95,70,0.4)',
          }}
        >
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
          <div className="relative z-10">
            <p className="text-emerald-200 text-xs uppercase tracking-widest font-semibold mb-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>Tip of the Day</p>
            <h3 className="text-white text-xl md:text-2xl font-bold leading-snug max-w-lg">
              Add new destinations to keep your catalog fresh and attract more bookings. 🌍
            </h3>
            <a
              href="/admin/destinations"
              className="mt-4 inline-flex items-center gap-2 bg-white text-emerald-700 text-sm font-semibold px-5 py-2.5 rounded-full shadow hover:shadow-md hover:bg-emerald-50 transition-all"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              Manage Destinations <span>→</span>
            </a>
          </div>
          <div className="hidden md:block text-7xl select-none opacity-80 relative z-10">🌏</div>
        </div>

      </div>
    </div>
  )
}