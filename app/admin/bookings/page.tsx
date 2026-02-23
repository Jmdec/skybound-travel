'use client'

import { useEffect, useState } from 'react'
import { AdminDataTable, Column } from '@/components/admin/AdminDataTable'
import { BookingDetailModal } from '@/components/admin/BookingDetailModal'
import { EditBookingModal } from '@/components/admin/EditBookingModal'
import { DeleteConfirmationModal } from '@/components/admin/DeleteConfirmationModal'

interface Booking {
  id: number
  reference_number: string
  full_name: string
  email: string
  phone: string
  total_amount: number
  payment_method: string
  payment_screenshot: string | null
  status: string
  created_at: string
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/bookings')
      const data = await response.json()
      setBookings(data.data || [])
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleView = (booking: Booking) => {
    setSelectedBooking(booking)
    setShowDetailModal(true)
  }

  const handleEdit = (booking: Booking) => {
    setSelectedBooking(booking)
    setShowEditModal(true)
  }

  const handleDelete = (booking: Booking) => {
    setSelectedBooking(booking)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (!selectedBooking) return
    try {
      setDeleteLoading(true)
      const response = await fetch(`/api/admin/bookings/${selectedBooking.id}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        setBookings(bookings.filter((b) => b.id !== selectedBooking.id))
        setShowDeleteModal(false)
        setSelectedBooking(null)
      }
    } catch (error) {
      console.error('Failed to delete booking:', error)
      throw error
    } finally {
      setDeleteLoading(false)
    }
  }

  const confirmed = bookings.filter((b) => b.status === 'confirmed').length
  const pending   = bookings.filter((b) => b.status === 'pending').length
  const totalRev  = bookings.filter((b) => b.status === 'confirmed').reduce((sum, b) => sum + parseFloat(String(b.total_amount)), 0)

  const columns: Column<Booking>[] = [
    { key: 'reference_number', label: 'Reference #', width: '130px' },
    { key: 'full_name', label: 'Customer', width: '150px' },
    { key: 'email', label: 'Email', width: '200px' },
    { key: 'phone', label: 'Phone', width: '130px' },
    {
      key: 'total_amount',
      label: 'Amount',
      width: '110px',
      render: (value) => (
        <span className="font-semibold text-gray-800">
          ₱{parseFloat(String(value)).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      width: '120px',
      render: (value) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
          value === 'confirmed'
            ? 'bg-emerald-100 text-emerald-700'
            : value === 'pending'
            ? 'bg-amber-100 text-amber-700'
            : 'bg-red-100 text-red-600'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${
            value === 'confirmed' ? 'bg-emerald-500' : value === 'pending' ? 'bg-amber-500' : 'bg-red-500'
          }`} />
          {value}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Created',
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
            background: 'linear-gradient(120deg, #0c4a6e 0%, #065f46 100%)',
            boxShadow: '0 12px 40px -8px rgba(12,74,110,0.4)',
          }}
        >
          <div
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }}
          />
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-7xl opacity-10 select-none hidden md:block">✈️</div>
          <div className="relative z-10">
            <p className="text-sky-300 text-xs uppercase tracking-widest font-semibold mb-1">Admin / Bookings</p>
            <h1 className="text-white text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
              Booking Management
            </h1>
            <p className="text-sky-200 text-sm mt-1">View, edit, and manage all travel reservations</p>
          </div>
        </div>

        {/* Mini Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Bookings', value: bookings.length, icon: '📋', bg: 'bg-sky-50',     text: 'text-sky-700',     border: 'border-sky-100'     },
            { label: 'Confirmed',      value: confirmed,        icon: '✅', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
            { label: 'Pending',        value: pending,          icon: '⏳', bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-100'   },
            {
              label: 'Total Revenue',
              value: `₱${totalRev.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              icon: '💰',
              bg: 'bg-violet-50',
              text: 'text-violet-700',
              border: 'border-violet-100',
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
          searchFields={['full_name', 'email', 'reference_number']}
          actions={{
            onView: handleView,
            onEdit: handleEdit,
            onDelete: handleDelete,
          }}
        />
      </div>

      <BookingDetailModal
        booking={selectedBooking}
        isOpen={showDetailModal}
        onClose={() => { setShowDetailModal(false); setSelectedBooking(null) }}
      />
      <EditBookingModal
        booking={selectedBooking}
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setSelectedBooking(null) }}
        onSave={(updated) => {
          setBookings(bookings.map((b) => (b.id === updated.id ? updated : b)))
          setShowEditModal(false)
          setSelectedBooking(null)
        }}
      />
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Booking"
        message={`Are you sure you want to delete booking ${selectedBooking?.reference_number}? This action cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelectedBooking(null) }}
        isLoading={deleteLoading}
      />
    </>
  )
}