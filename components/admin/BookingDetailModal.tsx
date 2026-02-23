'use client'

interface Booking {
  id: number
  reference_number: string
  full_name: string
  email: string
  phone: string
  total_amount: number
  payment_method: string
  payment_screenshot: string | null  // ✅ add this
  status: string
  created_at: string
}

interface BookingDetailModalProps {
  booking: Booking | null
  isOpen: boolean
  onClose: () => void
}

export function BookingDetailModal({ booking, isOpen, onClose }: BookingDetailModalProps) {
  if (!isOpen || !booking) return null

  const imgUrl = process.env.NEXT_PUBLIC_IMG_URL || ''

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-sm font-medium text-gray-600">Reference Number</label>
            <p className="text-lg font-semibold text-gray-900 mt-1">{booking.reference_number}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Status</label>
            <p className="mt-1">
              <span className={`px-3 py-1 rounded text-sm font-medium ${
                booking.status === 'confirmed'
                  ? 'bg-green-100 text-green-700'
                  : booking.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {booking.status}
              </span>
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Customer Name</label>
            <p className="text-lg font-semibold text-gray-900 mt-1">{booking.full_name}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Email</label>
            <p className="text-gray-600 mt-1">{booking.email}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Phone</label>
            <p className="text-gray-600 mt-1">{booking.phone}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Payment Method</label>
            <p className="text-gray-600 mt-1 capitalize">{booking.payment_method}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Total Amount</label>
            <p className="text-lg font-semibold text-gray-900 mt-1">
              ₱{parseFloat(String(booking.total_amount)).toFixed(2)}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600">Created Date</label>
            <p className="text-gray-600 mt-1">{new Date(booking.created_at).toLocaleString()}</p>
          </div>
        </div>

        {/* ✅ Payment Screenshot */}
        <div className="mb-6">
          <label className="text-sm font-medium text-gray-600 block mb-2">Payment Screenshot</label>
          {booking.payment_screenshot ? (
            <img
              src={`${imgUrl}${booking.payment_screenshot}`}
              alt="Payment receipt"
              className="w-full max-h-80 object-contain rounded-lg border border-gray-200 bg-gray-50"
            />
          ) : (
            <div className="w-full h-32 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-sm">
              No screenshot uploaded
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}