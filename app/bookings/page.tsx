'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import {
  Package,
  Calendar,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Eye,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface BookingItem {
  id: string;
  item_id: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface Booking {
  id: string;
  reference_number: string;
  full_name: string;
  email: string;
  phone: string;
  payment_method: string;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  items: BookingItem[];
  created_at: string;
}

const statusConfig = {
  pending: {
    label: 'Pending',
    icon: Clock,
    className: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  },
  confirmed: {
    label: 'Confirmed',
    icon: CheckCircle,
    className: 'bg-green-100 text-green-700 border border-green-200',
  },
  cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    className: 'bg-red-100 text-red-700 border border-red-200',
  },
};

const paymentLabels: Record<string, string> = {
  gcash: 'GCash',
  bank_transfer: 'Bank Transfer',
  credit_card: 'Credit Card',
  paypal: 'PayPal',
};

const ITEMS_PER_PAGE = 8;

function BookingDetailModal({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  if (!booking) return null;
  const status = statusConfig[booking.status] ?? statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <Dialog open={!!booking} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package size={18} className="text-sky-500" />
            {booking.reference_number}
          </DialogTitle>
        </DialogHeader>

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${status.className}`}>
            <StatusIcon size={12} />
            {status.label}
          </span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Calendar size={11} />
            {new Date(booking.created_at).toLocaleDateString('en-PH', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </span>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-xl p-4">
          {[
            { label: 'Full Name', value: booking.full_name },
            { label: 'Email', value: booking.email },
            { label: 'Phone', value: booking.phone },
            { label: 'Payment', value: paymentLabels[booking.payment_method] ?? booking.payment_method },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
              <p className="text-sm font-medium text-gray-700 truncate">{value}</p>
            </div>
          ))}
        </div>

        {/* Items */}
        <div>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest mb-2">Items</p>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {booking.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2 px-3 rounded-xl bg-gray-50 border border-gray-100"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">{item.name}</p>
                  <p className="text-xs text-gray-400">₱{item.price.toLocaleString()} × {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  ₱{item.subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </p>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
            <p className="text-sm font-semibold text-gray-500">Total</p>
            <p className="text-base font-bold text-sky-600">
              ₱{booking.total_amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function BookingsPage() {
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Booking | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) { setIsLoading(false); return; }

    const fetchBookings = async () => {
      try {
        const response = await fetch('/api/bookings', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!response.ok) throw new Error('Failed to fetch bookings');
        const data = await response.json();
        setBookings(data.bookings ?? []);
      } catch {
        setError('Could not load bookings. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookings();
  }, [isAuthenticated, authLoading, token]);

  const totalPages = Math.ceil(bookings.length / ITEMS_PER_PAGE);
  const paginated = bookings.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="relative py-16 px-4 bg-gradient-to-br from-sky-500 via-blue-600 to-emerald-500 overflow-hidden">
        <motion.div
          animate={{ x: ['0%', '100%'] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          className="absolute top-8 text-5xl opacity-30"
        >✈️</motion.div>
        <motion.div
          animate={{ x: ['100%', '0%'] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear', delay: 3 }}
          className="absolute bottom-8 text-4xl opacity-25"
        >✈️</motion.div>
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-5xl mt-10 md:text-6xl font-bold text-white mb-4">My Bookings</h1>
            <p className="text-xl text-white/90 max-w-2xl">Track and manage all your travel bookings in one place.</p>
          </motion.div>
        </div>
      </section>

      {/* Table Section */}
      <section className="max-w-6xl mx-auto px-4 py-10">

        {/* Not logged in */}
        {!authLoading && !isAuthenticated && (
          <div className="text-center py-24">
            <p className="text-5xl mb-4">🔐</p>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Sign in to view bookings</h2>
            <p className="text-gray-500 mb-6">You need to be logged in to see your bookings.</p>
            <Link href="/"><Button className="bg-gradient-to-r from-sky-500 to-blue-600 text-white">Go Home</Button></Link>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="h-12 bg-gray-50 border-b border-gray-100" />
            {[1,2,3,4,5].map((i) => (
              <div key={i} className="h-14 border-b border-gray-50 animate-pulse bg-gray-50 mx-4 my-2 rounded-xl" />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-16">
            <p className="text-red-500 font-medium">{error}</p>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !error && isAuthenticated && bookings.length === 0 && (
          <div className="text-center py-24">
            <Inbox size={48} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No bookings yet</h2>
            <p className="text-gray-500 mb-6">Start exploring our packages and book your first trip!</p>
            <Link href="/packages">
              <Button className="bg-gradient-to-r from-sky-500 to-blue-600 text-white">Browse Packages</Button>
            </Link>
          </div>
        )}

        {/* Table */}
        {!isLoading && !error && bookings.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

            {/* Summary */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">
                Showing <span className="font-semibold text-gray-600">{(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, bookings.length)}</span> of <span className="font-semibold text-gray-600">{bookings.length}</span> bookings
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Table head */}
              <div className="grid grid-cols-12 gap-2 px-5 py-3 bg-gray-50 border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
                <div className="col-span-3">Reference</div>
                <div className="col-span-2">Date</div>
                <div className="col-span-2">Payment</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2 text-right">Total</div>
                <div className="col-span-1 text-center">View</div>
              </div>

              {/* Table rows */}
              {paginated.map((booking, i) => {
                const status = statusConfig[booking.status] ?? statusConfig.pending;
                const StatusIcon = status.icon;
                return (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="grid grid-cols-12 gap-2 px-5 py-4 border-b border-gray-50 hover:bg-sky-50/40 transition-colors items-center"
                  >
                    <div className="col-span-3">
                      <p className="text-sm font-semibold text-gray-800 truncate">{booking.reference_number}</p>
                      <p className="text-xs text-gray-400 truncate">{booking.full_name}</p>
                    </div>
                    <div className="col-span-2 text-sm text-gray-500">
                      {new Date(booking.created_at).toLocaleDateString('en-PH', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })}
                    </div>
                    <div className="col-span-2 text-sm text-gray-500 flex items-center gap-1">
                      <CreditCard size={13} className="text-gray-300 shrink-0" />
                      {paymentLabels[booking.payment_method] ?? booking.payment_method}
                    </div>
                    <div className="col-span-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${status.className}`}>
                        <StatusIcon size={11} />
                        {status.label}
                      </span>
                    </div>
                    <div className="col-span-2 text-right text-sm font-bold text-gray-900">
                      ₱{booking.total_amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="col-span-1 flex justify-center">
                      <button
                        onClick={() => setSelected(booking)}
                        className="w-8 h-8 rounded-full bg-sky-50 hover:bg-sky-100 flex items-center justify-center transition-colors group"
                      >
                        <Eye size={14} className="text-sky-400 group-hover:text-sky-600" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-sky-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} className="text-gray-500" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${
                      p === page
                        ? 'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sm'
                        : 'border border-gray-200 text-gray-500 hover:bg-sky-50'
                    }`}
                  >
                    {p}
                  </button>
                ))}

                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-sky-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={16} className="text-gray-500" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </section>

      {/* Detail Modal */}
      <BookingDetailModal booking={selected} onClose={() => setSelected(null)} />

      {/* CTA */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-50 to-emerald-50">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">Ready for Your Next Adventure?</h2>
            <p className="text-lg text-muted-foreground mb-8">Browse our latest packages and book your next dream destination.</p>
            <Link href="/packages">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="px-8 py-6 text-lg font-semibold bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:shadow-lg">
                  Browse Packages
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}