'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Zap, X } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';

interface Promotion {
  id: number;
  title: string;
  badge_label: string | null;
  description: string;
  features: string[];
  discount_percentage: number;
  base_price: number;
  total_slots: number | null;
  remaining_slots: number | null;
  expires_at: string | null;
  active: boolean;
}

interface CurrentUser {
  name: string;
  email: string;
  phone?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function useCountdown(expiresAt: string | null): TimeLeft {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  useEffect(() => {
    if (!expiresAt) return
    const calc = () => {
      const diff = new Date(expiresAt).getTime() - Date.now()
      if (diff <= 0) return setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      })
    }
    calc()
    const interval = setInterval(calc, 1000)
    return () => clearInterval(interval)
  }, [expiresAt])
  return timeLeft
}

// ─── Booking Modal ────────────────────────────────────────────────────────────
function BookingModal({
  promotion,
  user,
  onClose,
}: {
  promotion: Promotion
  user: CurrentUser | null
  onClose: () => void
}) {
  const finalPrice = promotion.base_price > 0
    ? promotion.base_price - (promotion.base_price * promotion.discount_percentage / 100)
    : 0

  const [form, setForm] = useState({
    phone: '',
    payment_method: 'gcash',
    total_amount: finalPrice > 0 ? finalPrice.toFixed(2) : '',
  })
  const [receipt, setReceipt] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setReceipt(file)
      const reader = new FileReader()
      reader.onloadend = () => setReceiptPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError('')

      if (form.payment_method === 'gcash' && !receipt) {
        setError('Please upload your GCash receipt.')
        setLoading(false)
        return
      }

      const data = new FormData()
      data.append('promotion_id',   String(promotion.id))
      data.append('full_name',      user?.name || '')
      data.append('email',          user?.email || '')
      data.append('phone',          form.phone)
      data.append('payment_method', form.payment_method)
      data.append('total_amount',   String(parseFloat(form.total_amount) || 0))
      if (receipt) data.append('receipt', receipt)

      const response = await fetch('/api/promo-bookings', {
        method: 'POST',
        body: data,
      })

      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'Booking failed')
      setSuccess(`Booking confirmed! Reference: ${result.data.reference_number}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl p-6 max-h-[95vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Book Promotion</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500"
          >
            <X size={16} />
          </button>
        </div>

        {/* Promo summary */}
        <div className="mb-5 p-3 bg-gradient-to-r from-pink-50 to-red-50 rounded-xl border border-pink-100">
          <p className="text-sm font-semibold text-pink-700">{promotion.title}</p>
          <p className="text-xs text-pink-500 mt-0.5">{promotion.discount_percentage}% OFF</p>
        </div>

        {success ? (
          <div className="text-center py-6">
            <div className="text-4xl mb-3">🎉</div>
            <p className="text-green-600 font-semibold text-lg">Booking Confirmed!</p>
            <p className="text-gray-500 text-sm mt-2">{success}</p>
            <Button onClick={onClose} className="mt-6 w-full">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Pre-filled from logged in user — disabled */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
              <input
                type="text"
                value={user?.name || ''}
                disabled
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+63 9XX XXX XXXX"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                required
              />
            </div>

            {/* Editable fields */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Amount (₱)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.total_amount}
                readOnly={promotion.base_price > 0}
                onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
                placeholder="0.00"
                className={`w-full px-4 py-2.5 border rounded-lg text-sm ${
                  promotion.base_price > 0
                    ? 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'
                    : 'border-gray-300 focus:ring-2 focus:ring-pink-500 focus:outline-none'
                }`}
                required
              />
              {promotion.base_price > 0 && (
                <p className="text-xs text-gray-400 mt-1">
                  Auto-computed: ₱{promotion.base_price.toLocaleString()} − {promotion.discount_percentage}% discount
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Method</label>
              <select
                value={form.payment_method}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm bg-white"
              >
                <option value="gcash">GCash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="credit_card">Credit Card</option>
                <option value="paypal">PayPal</option>
              </select>
            </div>

            {/* GCash Receipt Upload */}
            {form.payment_method === 'gcash' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  GCash Receipt <span className="text-red-500">*</span>
                </label>
                {receiptPreview && (
                  <img
                    src={receiptPreview}
                    alt="Receipt preview"
                    className="w-full h-40 object-cover rounded-lg mb-2 border border-gray-200"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleReceiptChange}
                  className="w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100"
                />
                <p className="text-xs text-gray-400 mt-1">Upload screenshot of your GCash payment</p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-pink-500 to-red-500 text-white rounded-lg hover:opacity-90 text-sm font-medium disabled:opacity-50"
              >
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  )
}

// ─── Promotion Card ───────────────────────────────────────────────────────────
function PromotionCard({
  promotion,
  onBook,
}: {
  promotion: Promotion
  onBook: () => void
}) {
  const timeLeft = useCountdown(promotion.expires_at)
  const slotsPercent =
    promotion.total_slots && promotion.remaining_slots != null
      ? Math.round(((promotion.total_slots - promotion.remaining_slots) / promotion.total_slots) * 100)
      : null

  return (
    <div className="relative rounded-2xl overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500" />
      <div className="absolute inset-0 backdrop-blur-xl bg-white/10" />

      <div className="relative z-10 px-8 md:px-12 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

          {/* Left */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Zap className="text-white" size={28} />
              {promotion.badge_label && (
                <Badge className="bg-white/30 text-white border-white/50 text-sm px-3 py-1">
                  {promotion.badge_label}
                </Badge>
              )}
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">{promotion.title}</h2>
            <p className="text-white/90 text-lg mb-4 leading-relaxed">{promotion.description}</p>

            {/* Price display */}
            {promotion.base_price > 0 && (
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-white/60 line-through text-lg">
                  ₱{promotion.base_price.toLocaleString()}
                </span>
                <span className="text-white font-bold text-4xl">
                  ₱{(promotion.base_price - (promotion.base_price * promotion.discount_percentage / 100)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="bg-white/20 text-white text-sm font-bold px-2 py-1 rounded-full">
                  {promotion.discount_percentage}% OFF
                </span>
              </div>
            )}

            {Array.isArray(promotion.features) && promotion.features.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-8">
                {promotion.features.map((feature, i) => (
                  <Badge key={i} className="bg-white/20 text-white border-white/40 text-base px-4 py-2">
                    {feature}
                  </Badge>
                ))}
              </div>
            )}

            <AuthGuard>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={onBook}
                  className="bg-white text-red-500 hover:bg-gray-100 font-semibold px-8 py-6 rounded-full text-lg"
                >
                  Book Now
                </Button>
              </motion.div>
            </AuthGuard>
          </div>

          {/* Right */}
          <div className="flex flex-col gap-6">
            {promotion.expires_at && (
              <div>
                <h3 className="text-white/80 text-sm font-semibold mb-4 tracking-widest uppercase">
                  Offer Expires In
                </h3>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: 'Days', value: timeLeft.days },
                    { label: 'Hours', value: timeLeft.hours },
                    { label: 'Minutes', value: timeLeft.minutes },
                    { label: 'Seconds', value: timeLeft.seconds },
                  ].map((item) => (
                    <motion.div
                      key={item.label}
                      className="bg-white/20 backdrop-blur-md rounded-lg p-4 text-center border border-white/30"
                      whileHover={{ scale: 1.05 }}
                    >
                      <motion.div
                        key={`${item.label}-${item.value}`}
                        initial={{ scale: 1.2, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-3xl font-bold text-white mb-2"
                      >
                        {String(item.value).padStart(2, '0')}
                      </motion.div>
                      <p className="text-white/70 text-xs font-semibold uppercase">{item.label}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {promotion.total_slots != null && promotion.remaining_slots != null && (
              <motion.div
                className="bg-white/20 backdrop-blur-md rounded-lg p-6 border border-white/30"
                whileHover={{ scale: 1.02 }}
              >
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <span className="w-3 h-3 bg-yellow-300 rounded-full animate-pulse" />
                  Limited Slots Available
                </h4>
                <div className="bg-white/10 rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: `${slotsPercent}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-yellow-300 to-pink-400"
                  />
                </div>
                <p className="text-white/80 text-sm mt-2">
                  Only {promotion.remaining_slots} out of {promotion.total_slots} slots remaining
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
      />
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const [bookingPromo, setBookingPromo] = useState<Promotion | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch promotions and current user in parallel
        const [promoRes, userRes] = await Promise.all([
          fetch('/api/promotions'),
          fetch('/api/auth/me'),
        ])

        const promoData = await promoRes.json()
        setPromotions((promoData.data || []).filter((p: Promotion) => p.active))

        if (userRes.ok) {
          const userData = await userRes.json()
          setCurrentUser(userData.user || userData.data || null)
        }
      } catch (err) {
        console.error('Failed to fetch data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="h-96 rounded-2xl bg-gray-100 animate-pulse" />
        </div>
      </section>
    )
  }

  if (promotions.length === 0) return null

  return (
    <>
      <section id="promotions" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">

          {/* Tabs */}
          {promotions.length > 1 && (
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
              {promotions.map((promo, index) => (
                <button
                  key={promo.id}
                  onClick={() => setActiveTab(index)}
                  className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
                    activeTab === index
                      ? 'bg-gradient-to-r from-pink-500 to-red-500 text-white shadow-lg shadow-pink-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {promo.title}
                </button>
              ))}
            </div>
          )}

          {/* Active Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <PromotionCard
                promotion={promotions[activeTab]}
                onBook={() => setBookingPromo(promotions[activeTab])}
              />
            </motion.div>
          </AnimatePresence>

          {/* Dot indicators */}
          {promotions.length > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {promotions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTab(index)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    activeTab === index ? 'bg-pink-500 w-6' : 'w-2 bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Booking Modal */}
      <AnimatePresence>
        {bookingPromo && (
          <BookingModal
            promotion={bookingPromo}
            user={currentUser}
            onClose={() => setBookingPromo(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}