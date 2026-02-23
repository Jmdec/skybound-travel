'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';

const destinations = [
  {
    id: 1,
    name: 'Santorini, Greece',
    tagline: 'Where the Aegean meets the sky',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1600&h=900&fit=crop',
    color: 'from-blue-900/70 via-indigo-900/50 to-sky-800/60',
    accent: '#60A5FA',
  },
  {
    id: 2,
    name: 'Kyoto, Japan',
    tagline: 'Ancient temples, timeless serenity',
    image: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=1600&h=900&fit=crop',
    color: 'from-rose-900/70 via-pink-900/50 to-orange-800/60',
    accent: '#FB7185',
  },
  {
    id: 3,
    name: 'Patagonia, Argentina',
    tagline: 'Nature at its most untamed',
    image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1600&h=900&fit=crop',
    color: 'from-emerald-900/70 via-teal-900/50 to-cyan-800/60',
    accent: '#34D399',
  },
  {
    id: 4,
    name: 'Amalfi Coast, Italy',
    tagline: 'La dolce vita on the cliffs',
    image: '/amalfi.jpeg',
    color: 'from-amber-900/70 via-yellow-900/50 to-orange-800/60',
    accent: '#FCD34D',
  },
  {
    id: 5,
    name: 'Bali, Indonesia',
    tagline: 'The island of the gods',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1600&h=900&fit=crop',
    color: 'from-green-900/70 via-emerald-900/50 to-lime-800/60',
    accent: '#A3E635',
  },
  {
    id: 6,
    name: 'Machu Picchu, Peru',
    tagline: 'Lost city in the clouds',
    image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=1600&h=900&fit=crop',
    color: 'from-stone-900/70 via-gray-900/50 to-zinc-800/60',
    accent: '#A78BFA',
  },
];

const SLIDE_DURATION = 5000;

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const progressRef = useRef<NodeJS.Timeout | null>(null);

  const goTo = (index: number) => {
    setCurrent(index);
    setProgress(0);
  };

  const next = () => {
    setCurrent((prev) => (prev + 1) % destinations.length);
    setProgress(0);
  };

  useEffect(() => {
    setProgress(0);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) return 0;
        return p + 100 / (SLIDE_DURATION / 50);
      });
    }, 50);

    if (intervalRef.current) clearTimeout(intervalRef.current);
    intervalRef.current = setTimeout(next, SLIDE_DURATION);

    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, [current]);

  const active = destinations[current];

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-black"
      style={{ fontFamily: "'Cormorant Garamond', 'Georgia', serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;600;700&family=DM+Sans:wght@300;400;500&display=swap');
        .dest-card { font-family: 'DM Sans', sans-serif; }
        .hero-body { font-family: 'DM Sans', sans-serif; }
      `}</style>

      {/* Fullscreen background */}
      <AnimatePresence mode="sync">
        <motion.div
          key={current}
          className="absolute inset-0 z-0"
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 1.4, ease: [0.43, 0.13, 0.23, 0.96] }}
        >
          <Image
            src={active.image}
            alt={active.name}
            fill
            className="object-cover"
            priority
          />
        </motion.div>
      </AnimatePresence>

      {/* Dynamic color overlay */}
      <AnimatePresence>
        <motion.div
          key={`overlay-${current}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
          className={`absolute inset-0 bg-gradient-to-br ${active.color} z-10`}
        />
      </AnimatePresence>

      {/* Vignette */}
      <div className="absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.7)_100%)]" />

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-8 py-6">
        <div
          className="text-white/90 text-xl font-semibold tracking-widest uppercase"
          style={{ fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.25em', fontSize: '13px' }}
        >
          WANDERLUST
        </div>
        <div className="flex gap-6 hero-body text-white/70 text-sm">
          <Link href="/packages" className="hover:text-white transition-colors">Packages</Link>
          <Link href="/promotions" className="hover:text-white transition-colors">Deals</Link>
          <Link href="/about" className="hover:text-white transition-colors">About</Link>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-8 flex flex-col justify-end min-h-screen pb-52 pt-28">
        {/* Destination counter */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`counter-${current}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.5 }}
            className="hero-body text-white/50 text-sm mb-4 tracking-widest uppercase"
          >
            {String(current + 1).padStart(2, '0')} / {String(destinations.length).padStart(2, '0')}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.h1
            key={`title-${current}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-6xl md:text-8xl font-light text-white leading-none mb-3"
            style={{ letterSpacing: '-0.02em' }}
          >
            {active.name.split(',')[0]}
          </motion.h1>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.p
            key={`country-${current}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-white/60 text-2xl md:text-3xl font-light mb-4"
          >
            {active.name.split(', ')[1]}
          </motion.p>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.p
            key={`tagline-${current}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hero-body text-white/70 text-base md:text-lg italic mb-8"
          >
            {active.tagline}
          </motion.p>
        </AnimatePresence>

        <div className="flex gap-4">
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Link href="/packages">
              <button
                className="hero-body px-7 py-3.5 rounded-full text-sm font-medium text-black transition-all"
                style={{ background: active.accent }}
              >
                Explore Packages
              </button>
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
            <Link href="/promotions">
              <button className="hero-body px-7 py-3.5 rounded-full text-sm font-medium text-white border border-white/30 hover:border-white/60 transition-all backdrop-blur-sm">
                View Deals
              </button>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Bottom center horizontal thumbnail strip — desktop */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 hidden md:flex gap-3 items-end">
        {destinations.map((dest, i) => (
          <motion.button
            key={dest.id}
            onClick={() => goTo(i)}
            className="dest-card relative rounded-2xl overflow-hidden text-left group"
            style={{
              width: i === current ? '160px' : '72px',
              height: i === current ? '90px' : '64px',
              opacity: i === current ? 1 : 0.45,
              transition: 'width 0.5s cubic-bezier(0.16,1,0.3,1), height 0.5s cubic-bezier(0.16,1,0.3,1), opacity 0.4s ease',
              ...(i === current ? { boxShadow: `0 0 0 2px ${active.accent}` } : {}),
            }}
            whileHover={{ opacity: 1, scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            <Image src={dest.image} alt={dest.name} fill className="object-cover" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />

            {/* Progress bar on active */}
            {i === current && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20">
                <div
                  className="h-full"
                  style={{
                    background: active.accent,
                    width: `${progress}%`,
                    transition: 'none',
                  }}
                />
              </div>
            )}

            <div className="absolute inset-0 flex flex-col justify-end p-2.5">
              <p className="text-white text-xs font-medium leading-tight drop-shadow">
                {dest.name.split(',')[0]}
              </p>
              {i === current && (
                <p className="text-white/60 text-[10px] mt-0.5">
                  {dest.name.split(', ')[1]}
                </p>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Mobile dots */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-30 flex gap-2 md:hidden">
        {destinations.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === current ? '24px' : '6px',
              height: '6px',
              background: i === current ? active.accent : 'rgba(255,255,255,0.4)',
            }}
          />
        ))}
      </div>

      {/* Scroll hint */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 hidden md:flex flex-col items-center gap-1.5 hero-body"
      >
        <span className="text-white/40 text-xs tracking-widest uppercase">Scroll</span>
        <div className="w-px h-6 bg-gradient-to-b from-white/40 to-transparent" />
      </motion.div>
    </section>
  );
}