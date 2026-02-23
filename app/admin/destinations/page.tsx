'use client'

import { useEffect, useState } from 'react'
import { AdminDataTable, Column } from '@/components/admin/AdminDataTable'
import { DestinationModal } from '@/components/admin/DestinationModal'
import { DeleteConfirmationModal } from '@/components/admin/DeleteConfirmationModal'

interface Destination {
  id: number
  name: string
  description: string
  location: string
  image_path: string
  price: number
  rating: number
  popular: boolean
  created_at: string
}

export default function AdminDestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const imgUrl = process.env.NEXT_PUBLIC_IMG_URL || ''

  useEffect(() => { fetchDestinations() }, [])

  const fetchDestinations = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/destinations')
      const data = await response.json()
      setDestinations(data.data || [])
    } catch (error) {
      console.error('Failed to fetch destinations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => { setSelectedDestination(null); setIsEditing(false); setShowModal(true) }
  const handleEdit = (d: Destination) => { setSelectedDestination(d); setIsEditing(true); setShowModal(true) }
  const handleDelete = (d: Destination) => { setSelectedDestination(d); setShowDeleteModal(true) }

  const confirmDelete = async () => {
    if (!selectedDestination) return
    try {
      setDeleteLoading(true)
      const response = await fetch(`/api/admin/destinations/${selectedDestination.id}`, { method: 'DELETE' })
      if (response.ok) {
        setDestinations(destinations.filter((d) => d.id !== selectedDestination.id))
        setShowDeleteModal(false)
        setSelectedDestination(null)
      }
    } catch (error) {
      console.error('Failed to delete destination:', error)
      throw error
    } finally {
      setDeleteLoading(false)
    }
  }

  const popular = destinations.filter((d) => d.popular).length
  const avgRating = destinations.length
    ? (destinations.reduce((sum, d) => sum + d.rating, 0) / destinations.length).toFixed(1)
    : '—'

  const columns: Column<Destination>[] = [
    {
      key: 'image_path',
      label: 'Image',
      width: '70px',
      render: (value) => (
        <img
          src={`${imgUrl}${value}`}
          alt="destination"
          className="w-11 h-11 object-cover rounded-xl shadow-sm"
        />
      ),
    },
    { key: 'name', label: 'Name', width: '150px' },
    {
      key: 'location',
      label: 'Location',
      width: '140px',
      render: (value) => (
        <span className="inline-flex items-center gap-1 text-gray-500 text-sm">
          <span>📍</span>{value}
        </span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      width: '240px',
      render: (value) => (
        <span title={value} className="block max-w-[220px] truncate text-gray-400 text-sm">
          {value}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      width: '110px',
      render: (value) => (
        <span className="font-semibold text-gray-800">₱{parseFloat(String(value)).toLocaleString()}</span>
      ),
    },
    {
      key: 'rating',
      label: 'Rating',
      width: '100px',
      render: (value) => (
        <span className="inline-flex items-center gap-1 text-amber-500 font-semibold text-sm">
          ⭐ {value}<span className="text-gray-300 font-normal">/5</span>
        </span>
      ),
    },
    {
      key: 'popular',
      label: 'Popular',
      width: '90px',
      render: (value) => (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
          value ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
        }`}>
          {value ? '🔥 Yes' : 'No'}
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
        .add-btn { transition: transform 0.15s ease, box-shadow 0.15s ease; }
        .add-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 20px -4px rgba(5,150,105,0.4); }
      `}</style>

      <div className="space-y-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>

        {/* Page Header */}
        <div
          className="relative rounded-2xl overflow-hidden px-7 py-8"
          style={{
            background: 'linear-gradient(120deg, #065f46 0%, #0c4a6e 100%)',
            boxShadow: '0 12px 40px -8px rgba(6,95,70,0.4)',
          }}
        >
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-7xl opacity-10 select-none hidden md:block">🗺️</div>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <p className="text-emerald-300 text-xs uppercase tracking-widest font-semibold mb-1">Admin / Destinations</p>
              <h1 className="text-white text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                Featured Destinations
              </h1>
              <p className="text-emerald-200 text-sm mt-1">Manage and showcase your travel destinations</p>
            </div>
            <button
              onClick={handleCreate}
              className="add-btn flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-700 text-sm font-semibold rounded-xl shadow-md"
            >
              <span className="text-base">➕</span> New Destination
            </button>
          </div>
        </div>

        {/* Mini Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total',        value: destinations.length, icon: '🗺️', bg: 'bg-sky-50',     text: 'text-sky-700',     border: 'border-sky-100'     },
            { label: 'Popular',      value: popular,             icon: '🔥', bg: 'bg-orange-50',  text: 'text-orange-600',  border: 'border-orange-100'  },
            { label: 'Avg Rating',   value: `${avgRating} ⭐`,   icon: '⭐', bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-100'   },
            { label: 'Unpopular',    value: destinations.length - popular, icon: '📍', bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' },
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
          data={destinations}
          keyExtractor={(item) => item.id}
          loading={loading}
          searchable={true}
          searchFields={['name', 'location']}
          actions={{
            onEdit: handleEdit,
            onDelete: handleDelete,
          }}
        />
      </div>

      <DestinationModal
        destination={selectedDestination}
        isOpen={showModal}
        isEditing={isEditing}
        onClose={() => { setShowModal(false); setSelectedDestination(null) }}
        onSave={(destination) => {
          if (isEditing) {
            setDestinations(destinations.map((d) => (d.id === destination.id ? destination : d)))
          } else {
            setDestinations([...destinations, destination])
          }
          setShowModal(false)
          setSelectedDestination(null)
        }}
      />

      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Destination"
        message={`Are you sure you want to delete "${selectedDestination?.name}"? This action cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelectedDestination(null) }}
        isLoading={deleteLoading}
      />
    </>
  )
}