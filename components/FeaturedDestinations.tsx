'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Star, ArrowUpRight, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { AuthGuard } from './AuthGuard';

interface Destination {
  id: number;
  name: string;
  image_path: string;
  rating: number;
  price: number; // ✅
  popular: boolean;
  location: string;
  description: string;
}

interface FeaturedDestinationsProps {
  activeTag: string;
}

export default function FeaturedDestinations({ activeTag }: FeaturedDestinationsProps) {
  const { addToCart } = useCart();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [bookedId, setBookedId] = useState<number | null>(null);

  const imgUrl = process.env.NEXT_PUBLIC_IMG_URL || '';

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const res = await fetch('/api/destinations');
        const data = await res.json();
        setDestinations(data.data || []);
      } catch (error) {
        console.error('Failed to fetch destinations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, []);

  const toggleFavorite = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const handleBook = (destination: Destination, e?: React.MouseEvent) => {
  e?.stopPropagation();
  addToCart({
    id: destination.id,
    title: destination.name,
    image: `${imgUrl}${destination.image_path}`,
    price: destination.price, // ✅ was 0
    quantity: 1,
  });
  setBookedId(destination.id);
  setTimeout(() => setBookedId(null), 1800);
};

  const filtered =
    activeTag === 'All'
      ? destinations
      : activeTag === 'Popular'
      ? destinations.filter((d) => d.popular)
      : destinations.filter((d) => d.location.includes(activeTag));

  return (
    <section className="py-24 px-4 bg-[#080c14]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-14"
        >
          <p className="text-sky-400 text-sm font-semibold tracking-[0.2em] uppercase mb-3">
            Curated for you
          </p>
          <h2
            className="text-5xl md:text-6xl font-black text-white leading-none"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Featured
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-blue-400 to-emerald-400">
              Destinations
            </span>
          </h2>
        </motion.div>

        {/* Spinner */}
        {loading && (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="w-10 h-10 text-sky-400 animate-spin" />
          </div>
        )}

        {/* Grid */}
        {!loading && (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((destination, index) => (
                <motion.div
                  key={destination.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className="group relative rounded-2xl overflow-hidden cursor-pointer bg-white/5"
                  style={{ aspectRatio: '4/3' }}
                >
                  {/* Image */}
                  <img
  src={`${imgUrl}${destination.image_path}`}
  alt={destination.name}
  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
/>

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Hover tint */}
                  <div className="absolute inset-0 bg-sky-900/0 group-hover:bg-sky-900/20 transition-colors duration-500" />

                  {/* Top row */}
                  <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                    <span className="bg-black/40 backdrop-blur-md border border-white/10 text-white/80 text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full">
                      {destination.popular ? 'Popular' : destination.location}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={(e) => toggleFavorite(destination.id, e)}
                      className={`p-2 rounded-full backdrop-blur-md border transition-all duration-200 ${
                        favorites.includes(destination.id)
                          ? 'bg-red-500/80 border-red-400/50'
                          : 'bg-black/30 border-white/10 hover:bg-white/20'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          favorites.includes(destination.id)
                            ? 'fill-white text-white'
                            : 'text-white/70'
                        }`}
                      />
                    </motion.button>
                  </div>

                  {/* Bottom content */}
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="text-white/0 group-hover:text-white/60 text-xs italic mb-2 transition-all duration-300 translate-y-2 group-hover:translate-y-0 line-clamp-2">
                      {destination.description}
                    </p>
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <h3 className="text-xl font-bold text-white leading-tight mb-1">
                          {destination.name}
                        </h3>
                        <div className="flex items-center gap-1.5">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < Math.floor(destination.rating)
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-white/20'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-white/60 text-xs">{destination.rating}</span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        <AuthGuard>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => handleBook(destination, e)}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                              bookedId === destination.id
                                ? 'bg-emerald-500 text-white'
                                : 'bg-white text-gray-900 hover:bg-sky-400 hover:text-white'
                            }`}
                          >
                            {bookedId === destination.id ? (
                              'Added ✓'
                            ) : (
                              <>
                                Explore
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </motion.button>
                        </AuthGuard>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Empty state */}
            {filtered.length === 0 && (
              <div className="col-span-3 text-center text-white/40 py-20 text-lg">
                No destinations found.
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}