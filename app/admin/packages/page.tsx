'use client'

import { useEffect, useState } from 'react'
import { AdminDataTable, Column } from '@/components/admin/AdminDataTable'
import { PackageModal } from '@/components/admin/PackageModal'
import { DeleteConfirmationModal } from '@/components/admin/DeleteConfirmationModal'

interface Package {
  id: number
  name: string
  description: string
  destination: string
  price: number
  duration_days: number
  image_path: string
  featured: boolean
  created_at: string
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => { fetchPackages() }, [])

  const fetchPackages = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/packages')
      const data = await response.json()
      setPackages(data.data || [])
    } catch (error) {
      console.error('Failed to fetch packages:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => { setSelectedPackage(null); setIsEditing(false); setShowModal(true) }
  const handleEdit = (pkg: Package) => { setSelectedPackage(pkg); setIsEditing(true); setShowModal(true) }
  const handleDelete = (pkg: Package) => { setSelectedPackage(pkg); setShowDeleteModal(true) }

  const confirmDelete = async () => {
    if (!selectedPackage) return
    try {
      setDeleteLoading(true)
      const response = await fetch(`/api/admin/packages/${selectedPackage.id}`, { method: 'DELETE' })
      if (response.ok) {
        setPackages(packages.filter((p) => p.id !== selectedPackage.id))
        setShowDeleteModal(false)
        setSelectedPackage(null)
      }
    } catch (error) {
      console.error('Failed to delete package:', error)
      throw error
    } finally {
      setDeleteLoading(false)
    }
  }

  const featured = packages.filter((p) => p.featured).length
  const avgDuration = packages.length
    ? Math.round(packages.reduce((sum, p) => sum + p.duration_days, 0) / packages.length)
    : 0
  const avgPrice = packages.length
    ? packages.reduce((sum, p) => sum + p.price, 0) / packages.length
    : 0

  const columns: Column<Package>[] = [
    {
      key: 'image_path',
      label: 'Image',
      width: '70px',
      render: (value) => (
        <img
          src={`${process.env.NEXT_PUBLIC_IMG_URL}${value}`}
          alt="package"
          className="w-11 h-11 object-cover rounded-xl shadow-sm"
        />
      ),
    },
    { key: 'name', label: 'Package', width: '160px' },
    {
      key: 'destination',
      label: 'Destination',
      width: '150px',
      render: (value) => (
        <span className="inline-flex items-center gap-1 text-gray-500 text-sm">
          <span>📍</span>{value}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      width: '110px',
      render: (value) => (
        <span className="font-semibold text-gray-800">
          ₱{parseFloat(String(value)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      key: 'duration_days',
      label: 'Duration',
      width: '100px',
      render: (value) => (
        <span className="inline-flex items-center gap-1 text-sky-600 text-sm font-medium">
          🕐 {value} {value === 1 ? 'day' : 'days'}
        </span>
      ),
    },
    {
      key: 'featured',
      label: 'Featured',
      width: '100px',
      render: (value) => (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
          value ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
        }`}>
          {value ? '⭐ Yes' : 'No'}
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
        .add-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 20px -4px rgba(180,83,9,0.35); }
      `}</style>

      <div className="space-y-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>

        {/* Page Header */}
        <div
          className="relative rounded-2xl overflow-hidden px-7 py-8"
          style={{
            background: 'linear-gradient(120deg, #92400e 0%, #0c4a6e 100%)',
            boxShadow: '0 12px 40px -8px rgba(146,64,14,0.4)',
          }}
        >
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-7xl opacity-10 select-none hidden md:block">🧳</div>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <p className="text-amber-300 text-xs uppercase tracking-widest font-semibold mb-1">Admin / Packages</p>
              <h1 className="text-white text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                Travel Packages
              </h1>
              <p className="text-amber-200 text-sm mt-1">Create and manage your curated travel bundles</p>
            </div>
            <button
              onClick={handleCreate}
              className="add-btn flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-amber-700 text-sm font-semibold rounded-xl shadow-md"
            >
              <span className="text-base">➕</span> New Package
            </button>
          </div>
        </div>

        {/* Mini Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Packages', value: packages.length,               icon: '🧳', bg: 'bg-sky-50',    text: 'text-sky-700',    border: 'border-sky-100'    },
            { label: 'Featured',       value: featured,                       icon: '⭐', bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-100'  },
            { label: 'Avg Duration',   value: `${avgDuration} days`,          icon: '🕐', bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-100' },
            { label: 'Avg Price',      value: `₱${avgPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: '💰', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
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
          data={packages}
          keyExtractor={(item) => item.id}
          loading={loading}
          searchable={true}
          searchFields={['name', 'destination']}
          actions={{
            onEdit: handleEdit,
            onDelete: handleDelete,
          }}
        />
      </div>

      <PackageModal
        package={selectedPackage}
        isOpen={showModal}
        isEditing={isEditing}
        onClose={() => { setShowModal(false); setSelectedPackage(null) }}
        onSave={(pkg) => {
          if (isEditing) {
            setPackages(packages.map((p) => (p.id === pkg.id ? pkg : p)))
          } else {
            setPackages([...packages, pkg])
          }
          setShowModal(false)
          setSelectedPackage(null)
        }}
      />

      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Package"
        message={`Are you sure you want to delete "${selectedPackage?.name}"? This action cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelectedPackage(null) }}
        isLoading={deleteLoading}
      />
    </>
  )
}