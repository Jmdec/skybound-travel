'use client';

import { useState } from 'react';
import Hero from '@/components/Hero';
import CategorySection from '@/components/CategorySection';
import FeaturedDestinations from '@/components/FeaturedDestinations';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plane, Zap, MapPin, Users, Award, Headphones, Lock, Smile } from 'lucide-react';

export default function Home() {
  const [activeTag, setActiveTag] = useState('All');

  const features = [
    { icon: Plane, title: 'Exclusive Destinations', description: 'Explore handpicked destinations around the world' },
    { icon: Zap, title: 'Limited-Time Deals', description: 'Get incredible discounts on premium travel packages' },
    { icon: MapPin, title: 'Custom Itineraries', description: 'Plan your perfect trip with our expert travel consultants' },
    { icon: Users, title: 'Community Reviews', description: 'Read authentic reviews from real travelers' },
    { icon: Award, title: 'Award-Winning Service', description: 'Recognized for excellence in travel planning' },
    { icon: Headphones, title: '24/7 Support', description: 'Round-the-clock customer service for your peace of mind' },
    { icon: Lock, title: 'Secure Payments', description: 'Bank-level encryption for all transactions' },
    { icon: Smile, title: 'Satisfaction Guaranteed', description: 'Full refund if you are not completely satisfied' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.3 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <main className="min-h-screen bg-[#080c14]">
      <Hero />

      {/* Features Section */}
      <section className="relative py-28 px-4 overflow-hidden bg-[#0a0f1e]">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold tracking-widest uppercase rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
              Why SkyBound
            </span>
            <h2 className="text-5xl md:text-6xl font-bold mb-5 text-white leading-tight">
              Travel Smarter,{' '}
              <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
                Live Bolder
              </span>
            </h2>
            <p className="text-lg text-white/50 max-w-2xl mx-auto">
              Everything you need for a seamless, unforgettable journey — all in one place.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const isTop = index < 4;
              return (
                <motion.div key={index} variants={itemVariants} className="group">
                  <div className="relative h-full rounded-2xl p-px overflow-hidden bg-gradient-to-br from-white/10 to-white/0 hover:from-sky-500/40 hover:to-emerald-500/20 transition-all duration-500">
                    <div className="relative h-full rounded-2xl bg-white/5 backdrop-blur-sm p-6 flex flex-col gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isTop ? 'bg-gradient-to-br from-sky-500 to-blue-600' : 'bg-gradient-to-br from-emerald-500 to-teal-600'}`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold text-lg mb-1 group-hover:text-sky-300 transition-colors duration-300">
                          {feature.title}
                        </h3>
                        <p className="text-white/45 text-sm leading-relaxed group-hover:text-white/60 transition-colors duration-300">
                          {feature.description}
                        </p>
                      </div>
                      <div className={`absolute bottom-0 left-6 right-6 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${isTop ? 'bg-gradient-to-r from-sky-500 to-blue-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'}`} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Stat strip */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden"
          >
            {[
              { value: '120+', label: 'Destinations' },
              { value: '50K+', label: 'Happy Travelers' },
              { value: '4.9★', label: 'Average Rating' },
              { value: '24/7', label: 'Expert Support' },
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 hover:bg-white/10 transition-colors duration-300 py-8 text-center">
                <p className="text-3xl font-bold bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="text-white/40 text-sm mt-1 tracking-wide">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Category pills — controls destinations below */}
      <CategorySection activeTag={activeTag} onTagChange={setActiveTag} />

      {/* Destinations grid — filtered by activeTag */}
      <FeaturedDestinations activeTag={activeTag} />

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500 relative overflow-hidden">
        <motion.div
          animate={{ x: ['0%', '100%'] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute top-10 text-4xl opacity-20"
        >
          ✈️
        </motion.div>
        <motion.div
          animate={{ x: ['100%', '0%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear', delay: 2 }}
          className="absolute bottom-10 right-0 text-3xl opacity-20"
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
              Ready for Your Next Adventure?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Browse our exclusive packages, check out limited-time promotions, or get in touch with our travel experts.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap">
              <Link href="/packages">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button className="px-8 py-6 text-lg font-semibold bg-white text-blue-600 hover:bg-gray-100">
                    Explore Packages
                  </Button>
                </motion.div>
              </Link>
              <Link href="/promotions">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="outline" className="px-8 py-6 text-lg font-semibold bg-white text-blue-600 hover:bg-gray-100">
                    View Deals
                  </Button>
                </motion.div>
              </Link>
              <Link href="/contact">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="secondary" className="px-8 py-6 text-lg font-semibold">
                    Get In Touch
                  </Button>
                </motion.div>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}