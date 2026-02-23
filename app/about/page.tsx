'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Compass, Users, Globe, Award, Zap, Heart } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutPage() {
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

  const stats = [
    { number: '50K+', label: 'Happy Travelers' },
    { number: '150+', label: 'Destinations' },
    { number: '10+', label: 'Years Experience' },
    { number: '98%', label: 'Satisfaction Rate' },
  ];

  return (
    <main className="min-h-screen bg-background">
      {/* Header Section */}
      <section className="relative py-16 px-4 bg-gradient-to-br from-sky-500 via-blue-600 to-emerald-500 overflow-hidden">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute top-20 right-20 text-6xl opacity-20"
        >
          🌍
        </motion.div>

        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link href="/">
              <Button variant="outline" className="mb-6 text-white border-white hover:bg-white/20">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back Home
              </Button>
            </Link>

            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              About SkyBound Travel
            </h1>
            <p className="text-xl text-white/90 max-w-2xl">
              Crafting unforgettable travel experiences for over a decade.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-bold mb-6 text-foreground">
                Our Mission
              </h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                At SkyBound Travel, we believe that travel is more than just visiting new places—it's about creating memories that last a lifetime. Our mission is to make travel accessible, affordable, and unforgettable for everyone.
              </p>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                We partner with the best hotels, airlines, and local guides worldwide to ensure every journey is seamless and spectacular. Whether you're seeking adventure, relaxation, or cultural exploration, we've got the perfect itinerary for you.
              </p>
              <Link href="/packages">
                <Button className="px-8 py-6 text-lg bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:shadow-lg">
                  Start Your Adventure
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-2 gap-4"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-sky-500 to-blue-600 p-8 rounded-2xl text-white text-center"
                >
                  <div className="text-4xl md:text-5xl font-bold mb-2">{stat.number}</div>
                  <div className="text-white/90">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-50 to-emerald-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              Why Choose SkyBound?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We're committed to providing the best travel experiences with exceptional service
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <CardTitle>{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base">
                        {feature.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              Our Core Values
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Heart,
                title: 'Passion',
                description: 'We love what we do and it shows in every detail of our service',
              },
              {
                icon: Zap,
                title: 'Innovation',
                description: 'Constantly improving and adopting new technologies for better experiences',
              },
              {
                icon: Award,
                title: 'Excellence',
                description: 'Committed to delivering the highest standards in travel services',
              },
            ].map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gradient-to-br from-blue-50 to-emerald-50 p-8 rounded-2xl"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center mb-6">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-foreground">{value.title}</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">{value.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-sky-500 via-blue-600 to-emerald-500">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
              Join Thousands of Happy Travelers
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Let's create your next unforgettable travel memory together
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/packages">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    className="px-8 py-6 text-lg font-semibold bg-white text-blue-600 hover:bg-gray-100"
                  >
                    Explore Packages
                  </Button>
                </motion.div>
              </Link>

              <Link href="/contact">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="outline"
                    className="px-8 py-6 text-lg font-semibold text-white border-white hover:bg-white/20"
                  >
                    Contact Us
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
