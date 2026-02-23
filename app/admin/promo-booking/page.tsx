'use client'

import { useEffect, useState } from 'react'
import { AdminDataTable, Column } from '@/components/admin/AdminDataTable'

interface PromoBooking {
  id: number
  reference_number: string
  full_name: string
  email: string
  phone: string
  payment_method: string
  total_amount: number
  status: 'pending' | 'confirmed' | 'cancelled'
  receipt_path: string | null
  promotion: {
    id: number
    title: string
    discount_percentage: number
  } | null
  created_at: string
}



export default function AdminPromoBookingsPage() {
  const [bookings, setBookings] = useState<PromoBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null)

  useEffect(() => { fetchBookings() }, [])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/promo-bookings')
      const data = await response.json()
      setBookings(data.data || [])
    } catch (error) {
      console.error('Failed to fetch promo bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: number, status: string) => {
    try {
      setUpdatingId(id)
      const response = await fetch(`/api/admin/promo-bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (response.ok) {
        setBookings(bookings.map((b) =>
          b.id === id ? { ...b, status: status as PromoBooking['status'] } : b
        ))
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    } finally {
      setUpdatingId(null)
    }
  }

  const confirmed  = bookings.filter((b) => b.status === 'confirmed').length
  const pending    = bookings.filter((b) => b.status === 'pending').length
  const cancelled  = bookings.filter((b) => b.status === 'cancelled').length
  const totalRev   = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + Number(b.total_amount), 0)

  const columns: Column<PromoBooking>[] = [
    {
      key: 'reference_number',
      label: 'Reference',
      width: '150px',
      render: (value) => (
        <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-1 rounded-lg">{value}</span>
      ),
    },
    {
      key: 'promotion',
      label: 'Promotion',
      width: '170px',
      render: (value) =>
        value ? (
          <div>
            <p className="text-sm font-semibold text-gray-800 leading-tight">{value.title}</p>
            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded-md mt-0.5">
              🏷️ {value.discount_percentage}% OFF
            </span>
          </div>
        ) : (
          <span className="text-gray-300 text-xs">—</span>
        ),
    },
    { key: 'full_name', label: 'Name', width: '140px' },
    { key: 'email',     label: 'Email', width: '180px' },
    { key: 'phone',     label: 'Phone', width: '130px' },
    {
      key: 'payment_method',
      label: 'Payment',
      width: '120px',
      render: (value) => (
        <span className="px-2 py-1 bg-sky-50 text-sky-700 rounded-lg text-xs font-semibold capitalize">
          {value.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'total_amount',
      label: 'Amount',
      width: '110px',
      render: (value) => (
        <span className="font-bold text-gray-800">
          ₱{Number(value).toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      key: 'receipt_path',
      label: 'Receipt',
      width: '90px',
      render: (value) =>
        value ? (
          <button
            onClick={() => setSelectedReceipt(value)}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg text-xs font-semibold transition-colors"
          >
            🧾 View
          </button>
        ) : (
          <span className="text-gray-300 text-xs">—</span>
        ),
    },
    {
      key: 'status',
      label: 'Status',
      width: '150px',
      render: (value, row) => (
        <select
          value={value}
          disabled={updatingId === row.id}
          onChange={(e) => updateStatus(row.id, e.target.value)}
          className={`text-xs font-semibold px-2.5 py-1.5 rounded-full border-0 cursor-pointer focus:ring-2 focus:ring-sky-400 focus:outline-none disabled:opacity-50 ${
            value === 'confirmed' ? 'bg-emerald-100 text-emerald-700'
            : value === 'pending' ? 'bg-amber-100 text-amber-700'
            : 'bg-red-100 text-red-600'
          }`}
        >
          <option value="pending">⏳ Pending</option>
          <option value="confirmed">✅ Confirmed</option>
          <option value="cancelled">❌ Cancelled</option>
        </select>
      ),
    },
    {
      key: 'created_at',
      label: 'Booked',
      width: '120px',
      render: (value) => (
        <span className="text-gray-400 text-xs">
          {new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      ),
    },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@400;500;600&display=swap');
        .stat-chip { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .stat-chip:hover { transform: translateY(-2px); box-shadow: 0 6px 20px -4px rgba(0,0,0,0.1); }
      `}</style>

      <div className="space-y-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>

        {/* Page Header */}
        <div
          className="relative rounded-2xl overflow-hidden px-7 py-8"
          style={{
            background: 'linear-gradient(120deg, #831843 0%, #0c4a6e 100%)',
            boxShadow: '0 12px 40px -8px rgba(131,24,67,0.4)',
          }}
        >
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-7xl opacity-10 select-none hidden md:block">🎟️</div>
          <div className="relative z-10">
            <p className="text-pink-300 text-xs uppercase tracking-widest font-semibold mb-1">Admin / Promo Bookings</p>
            <h1 className="text-white text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
              Promo Bookings
            </h1>
            <p className="text-pink-200 text-sm mt-1">Review receipts and update promotion booking statuses</p>
          </div>
        </div>

        {/* Mini Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total',     value: bookings.length, icon: '📋', bg: 'bg-sky-50',     text: 'text-sky-700',     border: 'border-sky-100'     },
            { label: 'Confirmed', value: confirmed,        icon: '✅', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
            { label: 'Pending',   value: pending,          icon: '⏳', bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-100'   },
            {
              label: 'Revenue',
              value: `₱${totalRev.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              icon: '💰',
              bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-100',
            },
          ].map((s) => (
            <div key={s.label} className={`stat-chip ${s.bg} border ${s.border} rounded-2xl px-4 py-4 flex items-center gap-3`}>
              <span className="text-2xl">{s.icon}</span>
              <div>
                <p className="text-xs text-gray-400 font-medium">{s.label}</p>
                <p className={`text-lg font-bold ${s.text} leading-tight`}>
                  {loading
                    ? <span className="inline-block w-10 h-5 bg-gray-200 rounded animate-pulse" />
                    : s.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <AdminDataTable
          columns={columns}
          data={bookings}
          keyExtractor={(item) => item.id}
          loading={loading}
          searchable={true}
          searchFields={['reference_number', 'full_name', 'email']}
        />
      </div>

      {/* Receipt Preview Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-white rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ background: 'linear-gradient(120deg, #831843, #0c4a6e)' }}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">🧾</span>
                <h3 className="font-bold text-white text-sm">Payment Receipt</h3>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white text-xs transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <img
                src={selectedReceipt}
                alt="Receipt"
                className="w-full rounded-xl object-contain max-h-[70vh]"
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}