'use client'

import { useState, useEffect } from 'react'
import { Promotion } from '@/types/promotion'

interface PromotionModalProps {
  promotion: Promotion | null
  isOpen: boolean
  isEditing: boolean
  onClose: () => void
  onSave: (promotion: Promotion) => void
}

export function PromotionModal({
  promotion,
  isOpen,
  isEditing,
  onClose,
  onSave,
}: PromotionModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    badge_label: '',
    description: '',
    features: '',
    discount_percentage: 0,
    base_price: 0,
    total_slots: '',
    remaining_slots: '',
    expires_at: '',
    active: true,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isEditing && promotion) {
      setFormData({
        title: promotion.title,
        badge_label: promotion.badge_label ?? '',
        description: promotion.description,
        features: Array.isArray(promotion.features) ? promotion.features.join(', ') : '',
        discount_percentage: promotion.discount_percentage,
        base_price: promotion.base_price ?? 0,
        total_slots: promotion.total_slots != null ? String(promotion.total_slots) : '',
        remaining_slots: promotion.remaining_slots != null ? String(promotion.remaining_slots) : '',
        expires_at: promotion.expires_at ? promotion.expires_at.slice(0, 16) : '',
        active: promotion.active,
      })
    } else {
      setFormData({
        title: '',
        badge_label: '',
        description: '',
        features: '',
        discount_percentage: 0,
    base_price: 0,
        total_slots: '',
        remaining_slots: '',
        expires_at: '',
        active: true,
      })
    }
  }, [promotion, isEditing, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError('')

      const featuresArray = formData.features
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean)

      const url = isEditing
        ? `/api/admin/promotions/${promotion?.id}`
        : '/api/admin/promotions'

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          badge_label: formData.badge_label,
          description: formData.description,
          features: JSON.stringify(featuresArray),
          discount_percentage: formData.discount_percentage,
          base_price: formData.base_price,
          total_slots: formData.total_slots || null,
          remaining_slots: formData.remaining_slots || null,
          expires_at: formData.expires_at || null,
          active: formData.active,
        }),
      })

      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Failed to save promotion')

      onSave(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save promotion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-2xl p-5 sm:p-6 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">

        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit' : 'New'} Promotion
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Special Summer Sale"
              className="w-full px-3 sm:px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Badge Label</label>
            <input
              type="text"
              value={formData.badge_label}
              onChange={(e) => setFormData({ ...formData, badge_label: e.target.value })}
              placeholder="e.g. Limited Time Offer"
              className="w-full px-3 sm:px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g. Get up to 40% off on selected destinations..."
              className="w-full px-3 sm:px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm h-20 resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Features <span className="text-gray-400 font-normal">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={formData.features}
              onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              placeholder="e.g. Free Flights, 5-Star Hotels, Airport Transfer"
              className="w-full px-3 sm:px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
            />
            {formData.features && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.features.split(',').map((f, i) =>
                  f.trim() ? (
                    <span key={i} className="px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-medium">
                      {f.trim()}
                    </span>
                  ) : null
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Base Price (₱)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.base_price}
                onChange={(e) => setFormData({ ...formData, base_price: parseFloat(e.target.value) || 0 })}
                placeholder="e.g. 5000"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Discount %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.discount_percentage}
                onChange={(e) => setFormData({ ...formData, discount_percentage: parseFloat(e.target.value) })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                required
              />
            </div>
          </div>
          {/* Live price preview */}
          {formData.base_price > 0 && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-sm">
              <span className="text-gray-500 line-through mr-2">₱{formData.base_price.toLocaleString()}</span>
              <span className="text-blue-700 font-bold text-base">
                ₱{(formData.base_price - (formData.base_price * formData.discount_percentage / 100)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-green-600 ml-2 font-medium">({formData.discount_percentage}% OFF)</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Slots</label>
              <input
                type="number"
                min="0"
                value={formData.total_slots}
                onChange={(e) => setFormData({ ...formData, total_slots: e.target.value })}
                placeholder="e.g. 50"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Remaining Slots</label>
              <input
                type="number"
                min="0"
                value={formData.remaining_slots}
                onChange={(e) => setFormData({ ...formData, remaining_slots: e.target.value })}
                placeholder="e.g. 12"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Offer Expires At</label>
            <input
              type="datetime-local"
              value={formData.expires_at}
              onChange={(e) => setFormData({ ...formData, expires_at: e.target.value })}
              className="w-full px-3 sm:px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="active"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="active" className="text-sm text-gray-700">Active Promotion</label>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:justify-end pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full sm:w-auto px-4 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium transition-colors"
            >
              {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Promotion'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}