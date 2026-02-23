'use client';

import TravelPackages from '@/components/TravelPackages';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PackagesPage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header Section */}
      <section className="relative py-16 px-4 bg-gradient-to-br from-sky-500 via-blue-600 to-emerald-500 overflow-hidden">
        {/* Animated airplane emojis */}
        <motion.div
          animate={{ x: ['0%', '100%'] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          className="absolute top-8 text-5xl opacity-30"
        >
          ✈️
        </motion.div>

        <motion.div
          animate={{ x: ['100%', '0%'] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear', delay: 3 }}
          className="absolute bottom-8 text-4xl opacity-25"
        >
          ✈️
        </motion.div>

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
           

            <h1 className="text-5xl mt-10 md:text-6xl font-bold text-gray mb-4">
              Explore Our Packages
            </h1>
            <p className="text-xl text-white/90 max-w-2xl">
              Choose from our handpicked collection of premium travel packages designed for every adventure seeker.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Travel Packages Component */}
      <TravelPackages />

      {/* Call to Action Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-50 to-emerald-50">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
              Need Help Choosing?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Our travel experts are ready to help you plan the perfect getaway tailored to your preferences.
            </p>

            <Link href="/contact">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  className="px-8 py-6 text-lg font-semibold bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:shadow-lg"
                >
                  Contact Our Experts
                </Button>
              </motion.div>
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
