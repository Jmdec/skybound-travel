'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/lib/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CheckCircle2, ArrowRight, ShoppingCart, Upload, X, ImageIcon } from 'lucide-react';

const PAYMENT_METHODS = [
  {
    id: 'gcash',
    name: 'GCash',
    bg: 'bg-blue-50',
    border: 'border-blue-300',
    selectedBorder: 'border-blue-500',
    selectedBg: 'bg-blue-50',
    number: '09456-754-591',
    accountName: 'Juan dela Cruz',
    logo: '💙',
  },
  {
    id: 'maya',
    name: 'Maya',
    bg: 'bg-green-50',
    border: 'border-green-300',
    selectedBorder: 'border-green-500',
    selectedBg: 'bg-green-50',
    number: '09456-754-591',
    accountName: 'Juan dela Cruz',
    logo: '💚',
  },
  {
    id: 'securitybank',
    name: 'Security Bank',
    bg: 'bg-red-50',
    border: 'border-red-300',
    selectedBorder: 'border-red-500',
    selectedBg: 'bg-red-50',
    number: 'XXXX-XXXX-XXXX-XXXX',
    accountName: 'Juan dela Cruz',
    logo: '❤️',
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const { isAuthenticated, isLoading: authLoading, user, token } = useAuth();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<string>('gcash');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedTotal, setSavedTotal] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    referenceNumber: '',
  });

  // Auto-populate form with logged-in user details
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  // Redirect to login if not authenticated
  if (authLoading) {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-muted-foreground text-sm">Loading your details...</p>
      </div>
    </main>
  );
}


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => setScreenshotPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeScreenshot = () => {
    setScreenshot(null);
    setScreenshotPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (items.length === 0) return alert('Your cart is empty!');
  if (!screenshot) return alert('Please upload your payment screenshot!');

  try {
    setIsSubmitting(true);

    const formDataPayload = new FormData();
    formDataPayload.append('full_name', formData.fullName);
    formDataPayload.append('email', formData.email);
    formDataPayload.append('phone', formData.phone);
    formDataPayload.append('reference_number', formData.referenceNumber);
    formDataPayload.append('payment_method', selectedPayment);
    formDataPayload.append('total_amount', String(grandTotal));
    formDataPayload.append('payment_screenshot', screenshot);

    items.forEach((item, index) => {
      formDataPayload.append(`items[${index}][id]`, String(item.id));
      formDataPayload.append(`items[${index}][name]`, item.name || item.title || '');
      formDataPayload.append(`items[${index}][price]`, String(item.price));
      formDataPayload.append(`items[${index}][quantity]`, String(item.quantity));
    });

    // ✅ No Authorization header needed — cookie is sent automatically
    const response = await fetch('/api/bookings', {
      method: 'POST',
      credentials: 'include',
      body: formDataPayload,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Booking failed');
    }

    setSavedTotal(grandTotal);
    setOrderPlaced(true);
    clearCart();
  } catch (error) {
    alert(`Booking failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  } finally {
    setIsSubmitting(false);
  }
};
  const grandTotal = totalPrice; // no tax
  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === selectedPayment)!;

  if (authLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Loading your details...</p>
        </div>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-background via-emerald-50/30 to-background py-20 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex justify-center mb-6"
            >
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-full">
                <CheckCircle2 className="w-16 h-16 text-white" />
              </div>
            </motion.div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-foreground">
              Booking Success! 🎉
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-xl mx-auto px-4">
              Thank you for your booking! We'll verify your payment and send a confirmation to{' '}
              <strong>{formData.email}</strong> within 24 hours.
            </p>
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-6 mb-8 mx-4">
              <p className="text-sm text-muted-foreground mb-1">Total Paid</p>
              <p className="text-3xl font-bold text-emerald-600">₱{savedTotal.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-2">via {selectedMethod.name}</p>
            </div>
            <Link href="/">
              <Button className="px-8 py-6 text-base font-semibold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700">
                Back to Home
              </Button>
            </Link>
          </motion.div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-background py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <ShoppingCart className="w-16 h-16 mx-auto text-muted-foreground mb-6" />
          <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
          <p className="text-muted-foreground mb-8">Add some travel packages to get started!</p>
          <Link href="/packages">
            <Button className="px-8 py-6 text-lg font-semibold">Browse Packages</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-blue-50/20 to-background pt-24 sm:pt-28 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8 sm:mb-12 text-foreground"
        >
          Checkout
        </motion.h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left: Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Personal Information */}
            <Card className="border-0 shadow-md rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg sm:text-xl">Personal Information</CardTitle>
                <CardDescription>
                  {user
                    ? 'Your details have been pre-filled from your account'
                    : 'Enter your contact details for booking confirmation'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      placeholder="Full Name"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                      className="border-gray-300 h-11"
                    />
                    <Input
                      placeholder="Email Address"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="border-gray-300 h-11"
                    />
                  </div>
                  <Input
                    placeholder="Phone Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="border-gray-300 h-11"
                  />
                </form>
              </CardContent>
            </Card>

            {/* Payment Method Selection */}
            <Card className="border-0 shadow-md rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg sm:text-xl">Payment Method</CardTitle>
                <CardDescription>Select your preferred payment channel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSelectedPayment(method.id)}
                      className={`
                        flex flex-col items-center justify-center gap-1 p-3 sm:p-4 rounded-xl border-2 transition-all font-medium text-sm
                        ${selectedPayment === method.id
                          ? `${method.selectedBorder} ${method.selectedBg} shadow-md scale-[1.02]`
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                        }
                      `}
                    >
                      <span className="text-2xl">{method.logo}</span>
                      <span className="text-xs sm:text-sm font-semibold">{method.name}</span>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedPayment}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className={`rounded-xl p-4 sm:p-5 border ${selectedMethod.border} ${selectedMethod.bg}`}
                  >
                    <p className="text-sm font-semibold text-gray-500 mb-3">Send payment to:</p>
                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <span className="text-sm text-gray-500">Account Number</span>
                        <span className="font-bold text-base sm:text-lg tracking-wide">{selectedMethod.number}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <span className="text-sm text-gray-500">Account Name</span>
                        <span className="font-semibold">{selectedMethod.accountName}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 pt-2 border-t border-gray-200">
                        <span className="text-sm text-gray-500">Amount to Send</span>
                        <span className="font-bold text-lg text-emerald-600">₱{grandTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <Input
                  placeholder="Reference / Transaction Number"
                  name="referenceNumber"
                  value={formData.referenceNumber}
                  onChange={handleInputChange}
                  required
                  form="checkout-form"
                  className="border-gray-300 h-11"
                />

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Upload Payment Screenshot <span className="text-red-500">*</span>
                  </p>
                  {!screenshotPreview ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 sm:p-8 flex flex-col items-center gap-3 hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer"
                    >
                      <div className="bg-blue-100 p-3 rounded-full">
                        <Upload className="w-6 h-6 text-blue-500" />
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-gray-700 text-sm">Click to upload screenshot</p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG, JPEG up to 10MB</p>
                      </div>
                    </button>
                  ) : (
                    <div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                      <img
                        src={screenshotPreview}
                        alt="Payment screenshot"
                        className="w-full max-h-64 object-contain bg-gray-50"
                      />
                      <button
                        type="button"
                        onClick={removeScreenshot}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-md transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="p-2 bg-emerald-50 border-t border-emerald-200 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs text-emerald-700 font-medium truncate">{screenshot?.name}</span>
                      </div>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              form="checkout-form"
              disabled={isSubmitting || authLoading}
              className="w-full py-4 px-6 text-base sm:text-lg font-semibold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Processing...' : 'Confirm Booking'}
              {!isSubmitting && <ArrowRight className="w-5 h-5" />}
            </motion.button>
          </motion.div>

          {/* Right: Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-1"
          >
            <Card className="border-0 shadow-md rounded-2xl lg:sticky lg:top-20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg sm:text-xl">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-start justify-between pb-3 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex-1 pr-3">
                        <p className="font-semibold text-sm text-foreground leading-tight">
                          {item.name || item.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold text-sm text-foreground whitespace-nowrap">
                        ₱{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </motion.div>
                  ))}
                </div>

                <div className="space-y-2 pt-3 border-t border-gray-200">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Subtotal</span>
                    <span>₱{totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-gray-200">
                    <span className="font-bold text-foreground">Total</span>
                    <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
                      ₱{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                  <p className="text-xs text-emerald-700 font-semibold">✓ Verified Booking Process</p>
                  <p className="text-xs text-emerald-600 mt-0.5 leading-snug">
                    Confirmation will be sent to your email after payment verification
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </main>
  );
}