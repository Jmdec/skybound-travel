'use client';

import Promotions from '@/components/Promotions';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function PromotionsPage() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      {/* Header Section */}
      <section className="relative py-16 px-4 bg-gradient-to-br from-blue-600 via-blue-500 to-emerald-400 overflow-hidden">
        {/* Animated flying airplanes */}
        <motion.div
          animate={{ 
            x: ['-50%', '150%'],
            y: [0, -30, 0]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 left-0 text-6xl opacity-40"
        >
          ✈️
        </motion.div>

        <motion.div
          animate={{ 
            x: ['150%', '-50%'],
            y: [0, 30, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-20 right-0 text-5xl opacity-35"
        >
          ✈️
        </motion.div>

        <motion.div
          animate={{ 
            x: ['-50%', '150%'],
            rotate: [0, 15, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          className="absolute top-1/3 left-0 text-4xl opacity-30"
        >
          🎉
        </motion.div>

        {/* Subtle radial glow for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(255,255,255,0.08),transparent_70%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            

            {/* Limited-time badge */}
            <div className="inline-block mt-10 bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-5">
              🎉 Limited Time Deals
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              Exclusive Promotions
            </h1>
            <p className="text-xl text-white/90 max-w-2xl">
              Don&apos;t miss our limited-time offers and incredible deals on unforgettable travel experiences.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Promotions Component */}
      <Promotions />

      {/* Deals Grid Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-background to-blue-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              More Offers Available
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Check back regularly for new deals and promotions
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                badge: '50% OFF',
                title: 'Beach Getaway',
                description: 'Summer escape to tropical beaches',
                color: 'from-blue-500 to-cyan-400',
              },
              {
                badge: '35% OFF',
                title: 'Mountain Retreat',
                description: 'Peaceful alpine adventure',
                color: 'from-blue-600 to-emerald-400',
              },
              {
                badge: '40% OFF',
                title: 'City Explorer',
                description: 'Urban adventure in major cities',
                color: 'from-blue-500 to-teal-400',
              },
            ].map((deal, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative h-64 rounded-2xl overflow-hidden cursor-pointer group shadow-lg shadow-blue-200"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${deal.color}`} />
                
                <div className="absolute inset-0 backdrop-blur-sm bg-black/10 group-hover:bg-black/20 transition-colors" />

                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 + 0.2 }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-white text-center p-6 z-10"
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="mb-4"
                  >
                    <span className="text-5xl font-bold">{deal.badge}</span>
                  </motion.div>
                  <h3 className="text-2xl font-bold mb-2">{deal.title}</h3>
                  <p className="text-white/90">{deal.description}</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 z-20"
                >
                  <Button className="bg-white text-blue-600 hover:bg-blue-50 font-semibold">
                    View Deal
                  </Button>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA — matches site gradient exactly */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 via-blue-500 to-emerald-400 relative overflow-hidden">
        <motion.div
          animate={{ x: ['-50%', '150%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          className="absolute top-8 text-6xl opacity-25"
        >
          ✈️
        </motion.div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
              Book Your Dream Vacation Today
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              These offers are limited and going fast. Secure your spot now before they&apos;re gone!
            </p>

            <Link href="/packages">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  className="px-8 py-6 text-lg font-semibold bg-white text-blue-600 hover:bg-blue-50"
                >
                  Browse All Packages
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}