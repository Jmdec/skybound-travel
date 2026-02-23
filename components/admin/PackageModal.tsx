'use client'

import { useState, useEffect } from 'react'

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

interface PackageModalProps {
  package: Package | null
  isOpen: boolean
  isEditing: boolean
  onClose: () => void
  onSave: (pkg: Package) => void
}

export function PackageModal({
  package: pkg,
  isOpen,
  isEditing,
  onClose,
  onSave,
}: PackageModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    destination: '',
    price: 0,
    duration_days: 1,
    featured: false,
  })
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isEditing && pkg) {
      setFormData({
        name: pkg.name,
        description: pkg.description,
        destination: pkg.destination,
        price: pkg.price,
        duration_days: pkg.duration_days,
        featured: pkg.featured,
      })
      // ✅ Use NEXT_PUBLIC_IMG_URL for existing images from Laravel
      setImagePreview(`${process.env.NEXT_PUBLIC_IMG_URL}${pkg.image_path}`)
    } else {
      setFormData({
        name: '',
        description: '',
        destination: '',
        price: 0,
        duration_days: 1,
        featured: false,
      })
      setImage(null)
      setImagePreview('')
    }
  }, [pkg, isEditing, isOpen])

  if (!isOpen) return null

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(file)
      // ✅ New image uses base64 preview from FileReader
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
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
      data.append('destination', formData.destination)
      data.append('price', String(formData.price))
      data.append('duration_days', String(formData.duration_days))
      // ✅ Send "1"/"0" instead of "true"/"false" for Laravel boolean validation
      data.append('featured', formData.featured ? '1' : '0')
      if (image) {
        data.append('image', image)
      }

      const url = isEditing
        ? `/api/admin/packages/${pkg?.id}`
        : '/api/admin/packages'

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        body: data,
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.message || 'Failed to save package')
      }

      const result = await response.json()
      onSave(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save package')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          {isEditing ? 'Edit' : 'New'} Package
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Destination</label>
            <input
              type="text"
              value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Duration (days)</label>
            <input
              type="number"
              min="1"
              value={formData.duration_days}
              onChange={(e) =>
                setFormData({ ...formData, duration_days: parseInt(e.target.value) })
              }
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
              // ✅ Only required when creating, not editing
              required={!isEditing}
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="featured"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="h-4 w-4"
            />
            <label htmlFor="featured" className="ml-2 text-sm text-gray-700">
              Featured Package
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