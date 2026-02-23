'use client';

import { motion } from 'framer-motion';
import { Compass, Users, Globe, Award } from 'lucide-react';

const features = [
  {
    icon: Compass,
    title: 'Expert Planning',
    description: 'Our travel experts curate the best destinations for your needs',
  },
  {
    icon: Users,
    title: '24/7 Support',
    description: 'Round-the-clock customer service to assist you anytime',
  },
  {
    icon: Globe,
    title: 'Global Network',
    description: 'Access to exclusive deals worldwide',
  },
  {
    icon: Award,
    title: 'Award-Winning',
    description: 'Recognized for excellence in travel services',
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-gray-100"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Why Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-600">SkyBound Travel?</span>
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            We've been crafting unforgettable travel experiences for over a decade.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="bg-white rounded-xl p-8 shadow-lg hover:shadow-2xl transition-shadow"
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="inline-block p-3 bg-gradient-to-br from-sky-100 to-blue-100 rounded-lg mb-4"
              >
                <feature.icon className="text-sky-600" size={28} />
              </motion.div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-3 gap-8 mt-20 text-center"
        >
          {[
            { number: '500K+', label: 'Happy Travelers' },
            { number: '150+', label: 'Destinations' },
            { number: '10+', label: 'Years Experience' },
          ].map((stat, index) => (
            <div key={index}>
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
                className="text-4xl font-bold bg-gradient-to-r from-sky-500 to-blue-600 bg-clip-text text-transparent mb-2"
              >
                {stat.number}
              </motion.div>
              <p className="text-gray-600 font-semibold">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
