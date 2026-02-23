'use client';

import { motion } from 'framer-motion';
import { Plane, Home, Utensils, Ticket, MapPin } from 'lucide-react';

export const categories = [
  { icon: Plane, label: 'Airfare', tag: 'All' },
  { icon: Ticket, label: 'Beach', tag: 'Beach' },
  { icon: Utensils, label: 'Culture', tag: 'Culture' },
  { icon: Home, label: 'Luxury', tag: 'Luxury' },
  { icon: MapPin, label: 'Adventure', tag: 'Adventure' },
];

interface CategorySectionProps {
  activeTag: string;
  onTagChange: (tag: string) => void;
}

export default function CategorySection({ activeTag, onTagChange }: CategorySectionProps) {
  return (
    <section className="py-10 px-4 bg-[#080c14] border-y border-white/5">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.07 } },
          }}
          className="flex flex-wrap items-center gap-3 justify-center"
        >
          {/* All pill */}
          {['All', 'Beach', 'City', 'Romance', 'Modern', 'Luxury', 'Adventure', 'Culture', 'Art'].map(
            (tag, index) => {
              const isActive = activeTag === tag;
              return (
                <motion.button
                  key={tag}
                  variants={{
                    hidden: { opacity: 0, y: 12 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onTagChange(tag)}
                  className={`relative px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 border ${
                    isActive
                      ? 'bg-sky-500 text-white border-sky-400 shadow-lg shadow-sky-500/25'
                      : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10 hover:text-white/80 hover:border-white/20'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-pill"
                      className="absolute inset-0 rounded-full bg-sky-500"
                      style={{ zIndex: -1 }}
                      transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
                    />
                  )}
                  {tag}
                </motion.button>
              );
            }
          )}
        </motion.div>
      </div>
    </section>
  );
}