'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/context/CartContext';
import { AuthGuard } from '@/components/AuthGuard';

interface Package {
  rating: number;
  id: number
  name: string
  description: string
  destination: string
  price: number
  duration_days: number
  image_path: string
  featured: boolean
}

export default function TravelPackages() {
  const { addItem } = useCart();
  const containerRef = useRef<HTMLDivElement>(null);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  const imgUrl = process.env.NEXT_PUBLIC_IMG_URL || '';

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await fetch('/api/travelPackages');
        const data = await res.json();
        setPackages(data.data || []);
      } catch (error) {
        console.error('Failed to fetch packages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const handleAddToCart = (pkg: Package, e?: React.MouseEvent) => {
    if (e) {
      const button = e.currentTarget as HTMLElement;
      const buttonRect = button.getBoundingClientRect();

      const tempImg = document.createElement('img');
      tempImg.src = `${imgUrl}${pkg.image_path}`;
      tempImg.style.position = 'fixed';
      tempImg.style.width = '100px';
      tempImg.style.height = '100px';
      tempImg.style.left = buttonRect.left + 'px';
      tempImg.style.top = buttonRect.top + 'px';
      tempImg.style.zIndex = '9999';
      tempImg.style.borderRadius = '8px';
      tempImg.style.pointerEvents = 'none';
      document.body.appendChild(tempImg);

      const animation = tempImg.animate(
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          {
            transform: `translate(${window.innerWidth - 50}px, -${window.innerHeight - 50}px) scale(0)`,
            opacity: 0,
          },
        ],
        { duration: 600, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' }
      );

      animation.onfinish = () => document.body.removeChild(tempImg);
    }

    addItem({
      id: String(pkg.id),
      title: pkg.name,
      location: pkg.destination,
      price: pkg.price,
      image: `${imgUrl}${pkg.image_path}`,
      quantity: 1,
    });
  };

  return (
    <section id="packages" className="py-20 px-4 sm:px-6 lg:px-8 bg-white" ref={containerRef}>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Featured Travel{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-600">
              Packages
            </span>
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Discover our carefully curated travel packages designed to make your dream vacation a reality.
          </p>
        </motion.div>

        {/* Spinner */}
        {loading && (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
          </div>
        )}

        {/* Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {packages.map((pkg, index) => (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}
              >
                <Card className="overflow-hidden h-full flex flex-col hover:shadow-2xl transition-shadow" style={{ padding: 0 }}>

                  {/* Image */}
                  <div className="relative h-64 overflow-hidden bg-gray-200">
                    <motion.img
                      src={`${imgUrl}${pkg.image_path}`}
                      alt={pkg.name}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.3 }}
                    />
                    {pkg.featured && (
                      <Badge className="absolute top-4 right-4 bg-gradient-to-r from-pink-500 to-red-500 text-white">
                        Featured
                      </Badge>
                    )}
                  </div>

                  {/* Content */}
                  <div className="px-6 py-4 flex flex-col flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
                    <p className="text-sky-600 font-semibold mb-1">📍 {pkg.destination}</p>
                  <p className="text-gray-500 text-xs mb-2">
  🗓 {pkg.duration_days} {pkg.duration_days === 1 ? 'day' : 'days'}
</p>
                    <p className="text-gray-600 text-sm mb-4 flex-1">{pkg.description}</p>

                    {/* Rating */}
                    {/* <div className="flex items-center gap-2 mb-4">
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={
                              i < Math.floor(pkg.rating ?? 0)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }
                          />
                        ))}
                      </div>
                    </div> */}

                    {/* Price and Button */}
                    <div className="flex items-center justify-between mt-auto">
                      <div>
                        <p className="text-gray-600 text-sm">From</p>
                        <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-blue-600">
                          ₱{pkg.price.toLocaleString()}
                        </p>
                      </div>
                      <AuthGuard>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => handleAddToCart(pkg, e)}
                          className="p-3 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:shadow-lg transition-shadow"
                        >
                          <ShoppingCart size={20} />
                        </motion.button>
                      </AuthGuard>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}

            {/* Empty state */}
            {packages.length === 0 && (
              <div className="col-span-3 text-center text-gray-400 py-20 text-lg">
                No packages available.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}