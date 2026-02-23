'use client'

import { useEffect, useState } from 'react'
import { AdminDataTable, Column } from '@/components/admin/AdminDataTable'
import { PromotionModal } from '@/components/admin/PromotionModal'
import { DeleteConfirmationModal } from '@/components/admin/DeleteConfirmationModal'
import { Promotion } from '@/types/promotion'

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => { fetchPromotions() }, [])

  const fetchPromotions = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/promotions')
      const data = await response.json()
      setPromotions(data.data || [])
    } catch (error) {
      console.error('Failed to fetch promotions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => { setSelectedPromotion(null); setIsEditing(false); setShowModal(true) }
  const handleEdit = (p: Promotion) => { setSelectedPromotion(p); setIsEditing(true); setShowModal(true) }
  const handleDelete = (p: Promotion) => { setSelectedPromotion(p); setShowDeleteModal(true) }

  const confirmDelete = async () => {
    if (!selectedPromotion) return
    try {
      setDeleteLoading(true)
      const response = await fetch(`/api/admin/promotions/${selectedPromotion.id}`, { method: 'DELETE' })
      if (response.ok) {
        setPromotions(promotions.filter((p) => p.id !== selectedPromotion.id))
        setShowDeleteModal(false)
        setSelectedPromotion(null)
      }
    } catch (error) {
      console.error('Failed to delete promotion:', error)
      throw error
    } finally {
      setDeleteLoading(false)
    }
  }

  const active   = promotions.filter((p) => p.active).length
  const inactive = promotions.filter((p) => !p.active).length
  const expiringSoon = promotions.filter((p) => {
    if (!p.expires_at) return false
    const diff = new Date(p.expires_at).getTime() - Date.now()
    return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000
  }).length

  const columns: Column<Promotion>[] = [
    { key: 'title', label: 'Title', width: '160px' },
    {
      key: 'badge_label',
      label: 'Badge',
      width: '130px',
      render: (value) =>
        value ? (
          <span className="px-2.5 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">
            {value}
          </span>
        ) : <span className="text-gray-300 text-xs">—</span>,
    },
    {
      key: 'base_price',
      label: 'Base Price',
      width: '110px',
      render: (value) => value
        ? <span className="font-semibold text-gray-800">₱{Number(value).toLocaleString()}</span>
        : <span className="text-gray-300 text-xs">—</span>,
    },
    {
      key: 'discount_percentage',
      label: 'Discount',
      width: '110px',
      render: (value, row) => (
        <div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-100 text-rose-600 rounded-full text-xs font-semibold">
            🏷️ {value}% off
          </span>
          {row.base_price > 0 && (
            <p className="text-xs text-emerald-600 font-medium mt-0.5">
              ₱{(row.base_price - (row.base_price * value / 100)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'total_slots',
      label: 'Slots',
      width: '100px',
      render: (value, row) =>
        value != null ? (
          <span className="text-sm text-gray-600">
            <span className="font-semibold text-sky-700">{row.remaining_slots ?? '?'}</span>
            <span className="text-gray-300"> / </span>
            {value}
          </span>
        ) : <span className="text-gray-300 text-xs">—</span>,
    },
    {
      key: 'expires_at',
      label: 'Expires',
      width: '120px',
      render: (value) => {
        if (!value) return <span className="text-gray-300 text-xs">—</span>
        const diff = new Date(value).getTime() - Date.now()
        const soon = diff > 0 && diff < 7 * 24 * 60 * 60 * 1000
        return (
          <span className={`text-xs font-medium ${soon ? 'text-rose-500' : 'text-gray-500'}`}>
            {soon && '⚠️ '}
            {new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        )
      },
    },
    {
      key: 'active',
      label: 'Status',
      width: '100px',
      render: (value) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
          value ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${value ? 'bg-emerald-500' : 'bg-gray-400'}`} />
          {value ? 'Active' : 'Inactive'}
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
        .add-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 20px -4px rgba(109,40,217,0.35); }
      `}</style>

      <div className="space-y-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>

        {/* Page Header */}
        <div
          className="relative rounded-2xl overflow-hidden px-7 py-8"
          style={{
            background: 'linear-gradient(120deg, #4c1d95 0%, #0c4a6e 100%)',
            boxShadow: '0 12px 40px -8px rgba(76,29,149,0.4)',
          }}
        >
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="absolute right-8 top-1/2 -translate-y-1/2 text-7xl opacity-10 select-none hidden md:block">🎟️</div>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <p className="text-violet-300 text-xs uppercase tracking-widest font-semibold mb-1">Admin / Promotions</p>
              <h1 className="text-white text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                Promotions
              </h1>
              <p className="text-violet-200 text-sm mt-1">Create deals, discounts, and limited-time offers</p>
            </div>
            <button
              onClick={handleCreate}
              className="add-btn flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-white text-violet-700 text-sm font-semibold rounded-xl shadow-md"
            >
              <span className="text-base">➕</span> New Promotion
            </button>
          </div>
        </div>

        {/* Mini Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total',          value: promotions.length, icon: '🎟️', bg: 'bg-violet-50',  text: 'text-violet-700',  border: 'border-violet-100'  },
            { label: 'Active',         value: active,            icon: '✅', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
            { label: 'Inactive',       value: inactive,          icon: '⏸️', bg: 'bg-gray-50',    text: 'text-gray-600',    border: 'border-gray-200'    },
            { label: 'Expiring Soon',  value: expiringSoon,      icon: '⚠️', bg: 'bg-rose-50',    text: 'text-rose-600',    border: 'border-rose-100'    },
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
          data={promotions}
          keyExtractor={(item) => item.id}
          loading={loading}
          searchable={true}
          searchFields={['title', 'description']}
          actions={{
            onEdit: handleEdit,
            onDelete: handleDelete,
          }}
        />
      </div>

      <PromotionModal
        promotion={selectedPromotion}
        isOpen={showModal}
        isEditing={isEditing}
        onClose={() => { setShowModal(false); setSelectedPromotion(null) }}
        onSave={(promotion) => {
          if (isEditing) {
            setPromotions(promotions.map((p) => (p.id === promotion.id ? promotion : p)))
          } else {
            setPromotions([promotion, ...promotions])
          }
          setShowModal(false)
          setSelectedPromotion(null)
        }}
      />

      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Promotion"
        message={`Are you sure you want to delete "${selectedPromotion?.title}"? This action cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelectedPromotion(null) }}
        isLoading={deleteLoading}
      />
    </>
  )
}