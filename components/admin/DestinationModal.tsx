'use client'

import { useState, useEffect } from 'react'

interface Destination {
  id: number
  name: string
  description: string
  location: string
  image_path: string
  rating: number
  price: number // ✅
  popular: boolean
  created_at: string
}

interface DestinationModalProps {
  destination: Destination | null
  isOpen: boolean
  isEditing: boolean
  onClose: () => void
  onSave: (destination: Destination) => void
}

export function DestinationModal({
  destination,
  isOpen,
  isEditing,
  onClose,
  onSave,
}: DestinationModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    rating: 4.5,
    price: 0, // ✅
    popular: false,
  })
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const imgUrl = process.env.NEXT_PUBLIC_IMG_URL || ''

  useEffect(() => {
    if (isEditing && destination) {
      setFormData({
        name: destination.name,
        description: destination.description,
        location: destination.location,
        rating: destination.rating,
        price: destination.price, // ✅
        popular: destination.popular,
      })
      setImagePreview(`${imgUrl}${destination.image_path}`)
    } else {
      setFormData({
        name: '',
        description: '',
        location: '',
        rating: 4.5,
        price: 0, // ✅
        popular: false,
      })
      setImage(null)
      setImagePreview('')
    }
  }, [destination, isEditing, isOpen])

  if (!isOpen) return null

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError('')

      const data = new FormData()
      data.append('name', formData.name)
      data.append('description', formData.description)
      data.append('location', formData.location)
      data.append('rating', String(formData.rating))
      data.append('price', String(formData.price)) // ✅
      data.append('popular', String(formData.popular))
      if (image) {
        data.append('image', image)
      }

      const url = isEditing
        ? `/api/admin/destinations/${destination?.id}`
        : '/api/admin/destinations'

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        body: data,
      })

      if (!response.ok) throw new Error('Failed to save destination')

      const result = await response.json()
      onSave(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save destination')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {isEditing ? 'Edit' : 'New'} Destination
        </h2>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none h-20"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={formData.rating}
              onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* ✅ Price field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price (₱)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Image</label>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="preview"
                className="w-full h-32 object-cover rounded mb-2"
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="popular"
              checked={formData.popular}
              onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
              className="h-4 w-4"
            />
            <label htmlFor="popular" className="ml-2 text-sm text-gray-700">
              Popular Destination
            </label>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}