'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Menu, X, LogOut, User, Home, Package, Tag, Info, Phone, ChevronRight, Download } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/lib/context/AuthContext';
import CartDrawer from './CartDrawer';
import { LoginModal } from '@/components/LoginModal';
import { RegisterModal } from '@/components/RegisterModal';

const menuItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Packages', href: '/packages', icon: Package },
  { label: 'Promotions', href: '/promotions', icon: Tag },
  { label: 'About', href: '/about', icon: Info },
  { label: 'Contact', href: '/contact', icon: Phone },
];

export default function Navbar() {
  const { totalItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  // ✅ PWA Install
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstall(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    // Hide if already installed
    window.addEventListener('appinstalled', () => {
      setShowInstall(false);
      setDeferredPrompt(null);
    });

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstall(false);
      setDeferredPrompt(null);
    }
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/80 backdrop-blur-md shadow-lg'
            : 'bg-white/60 backdrop-blur-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="font-bold text-2xl bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500 bg-clip-text text-transparent"
          >
            ✈️ SkyBound Travel
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {menuItems.map((item) => (
              <Link key={item.label} href={item.href}>
                <motion.div
                  whileHover={{ scale: 1.1, color: '#0ea5e9' }}
                  className="text-gray-700 font-medium cursor-pointer transition-colors hover:text-sky-500"
                >
                  {item.label}
                </motion.div>
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">

            {/* ✅ Desktop Install Button */}
            {showInstall && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleInstall}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white text-xs font-semibold shadow-md hover:shadow-lg transition-all"
              >
                <Download size={13} />
                Install App
              </motion.button>
            )}

            {/* Cart */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ShoppingCart size={24} className="text-gray-700" />
              {totalItems > 0 && (
                <Badge
                  className="absolute -top-2 -right-2 bg-gradient-to-r from-pink-500 to-red-500 text-white"
                  variant="default"
                >
                  {totalItems}
                </Badge>
              )}
            </motion.button>

            {/* Desktop User Menu */}
            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="hidden md:flex items-center gap-2 p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  </motion.button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-xs text-gray-500 font-normal truncate">{user.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/bookings" className="flex items-center gap-2 cursor-pointer">
                      <User size={16} />
                      My Bookings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logout}
                    className="flex items-center gap-2 text-red-600 cursor-pointer"
                  >
                    <LogOut size={16} />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="hidden md:flex"
                onClick={() => setIsLoginOpen(true)}
              >
                Login
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu size={24} />
                </Button>
              </SheetTrigger>

              <SheetContent
                side="right"
                className="w-[300px] p-0 border-none bg-transparent shadow-none"
              >
                <div className="relative h-full bg-white/95 backdrop-blur-xl flex flex-col overflow-hidden">
                  <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-blue-500 to-emerald-400" />

                  <div className="px-6 pt-6 pb-4 flex items-center justify-between">
                    <span className="font-bold text-lg bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent tracking-tight">
                      ✈️ SkyBound
                    </span>
                    <button
                      onClick={() => setMobileOpen(false)}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                    >
                      <X size={16} className="text-gray-600" />
                    </button>
                  </div>

                  {/* ✅ Mobile Install Button */}
                  {showInstall && (
                    <motion.button
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => { handleInstall(); setMobileOpen(false); }}
                      className="mx-4 mb-3 flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-sm font-semibold shadow-md shadow-sky-200 hover:shadow-lg transition-all"
                    >
                      <Download size={15} />
                      Install App
                    </motion.button>
                  )}

                  {/* User card */}
                  {isAuthenticated && user ? (
                    <div className="mx-4 mb-4 p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-100">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-200 shrink-0">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 text-sm leading-tight">{user.name}</p>
                          <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
                        </div>
                      </div>
                      <Link
                        href="/bookings"
                        onClick={() => setMobileOpen(false)}
                        className="mt-3 flex items-center justify-between w-full px-3 py-2 rounded-xl bg-white border border-sky-100 shadow-sm hover:border-sky-300 hover:shadow-md transition-all group"
                      >
                        <span className="text-xs font-medium text-sky-600 flex items-center gap-1.5">
                          <User size={13} /> My Bookings
                        </span>
                        <ChevronRight size={13} className="text-sky-400 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  ) : (
                    <div className="mx-4 mb-4 flex flex-col gap-2">
                      <button
                        onClick={() => { setMobileOpen(false); setIsLoginOpen(true); }}
                        className="w-full p-4 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white text-center shadow-lg shadow-sky-200 hover:shadow-xl hover:scale-[1.02] transition-all"
                      >
                        <p className="font-semibold text-sm">Sign in to your account</p>
                        <p className="text-xs text-sky-100 mt-0.5">Access bookings & exclusive deals</p>
                      </button>
                      <button
                        onClick={() => { setMobileOpen(false); setIsRegisterOpen(true); }}
                        className="w-full py-2.5 rounded-2xl border border-sky-200 text-sky-600 text-sm font-medium hover:bg-sky-50 transition-all"
                      >
                        Create an account
                      </button>
                    </div>
                  )}

                  <div className="px-6 mb-2">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
                      Navigation
                    </span>
                  </div>

                  <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                    {menuItems.map((item, i) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.label}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05, duration: 0.25 }}
                        >
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-sky-50 group transition-all"
                          >
                            <div className="w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-sky-100 flex items-center justify-center transition-colors shrink-0">
                              <Icon size={15} className="text-gray-500 group-hover:text-sky-500 transition-colors" />
                            </div>
                            <span className="font-medium text-gray-700 group-hover:text-sky-600 text-sm transition-colors">
                              {item.label}
                            </span>
                            <ChevronRight size={14} className="ml-auto text-gray-300 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
                          </Link>
                        </motion.div>
                      );
                    })}
                  </nav>

                  <div className="p-4 border-t border-gray-100">
                    {isAuthenticated && (
                      <button
                        onClick={() => { logout(); setMobileOpen(false); }}
                        className="flex items-center gap-3 w-full px-3 py-3 rounded-xl hover:bg-red-50 group transition-all"
                      >
                        <div className="w-8 h-8 rounded-lg bg-red-50 group-hover:bg-red-100 flex items-center justify-center transition-colors shrink-0">
                          <LogOut size={15} className="text-red-400 group-hover:text-red-500 transition-colors" />
                        </div>
                        <span className="font-medium text-red-500 group-hover:text-red-600 text-sm">
                          Sign Out
                        </span>
                      </button>
                    )}
                    <p className="text-center text-[10px] text-gray-300 mt-3">
                      © 2025 SkyBound Travel
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </motion.nav>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <LoginModal
        open={isLoginOpen}
        onOpenChange={setIsLoginOpen}
        onSwitchToRegister={() => {
          setIsLoginOpen(false);
          setIsRegisterOpen(true);
        }}
      />

      <RegisterModal
        open={isRegisterOpen}
        onOpenChange={setIsRegisterOpen}
        onSwitchToLogin={() => {
          setIsRegisterOpen(false);
          setIsLoginOpen(true);
        }}
      />
    </>
  );
}