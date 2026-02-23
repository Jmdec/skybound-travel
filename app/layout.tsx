import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/lib/context/AuthContext'
import { TokenBridge } from '@/components/TokenBridge'
import { CartProvider } from '@/context/CartContext'
import ConditionalLayout from '@/components/ConditionalLayout'
import { Toaster } from '@/components/ui/toaster'
import FloatingSocialBar from '@/components/FloatingSocialBar'

import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

const BASE_URL = 'https://www.skyboundtravel.com'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'SkyBound Travel | #1 Travel Agency – Flights, Tours & Holiday Packages',
    template: '%s | SkyBound Travel',
  },
  description:
    'SkyBound Travel is your trusted travel agency for affordable flights, luxury tours, beach vacations, honeymoon packages, and group travel deals. Book now and explore the world without limits!',
  keywords: [
    'travel agency',
    'best travel agency',
    'affordable travel packages',
    'cheap flights',
    'holiday packages',
    'tour packages',
    'beach vacation',
    'honeymoon packages',
    'group travel',
    'luxury travel',
    'international travel',
    'domestic travel',
    'travel deals',
    'all-inclusive vacation',
    'travel booking',
    'vacation packages',
    'adventure travel',
    'family vacation packages',
    'cruise deals',
    'last minute travel deals',
  ],
  authors: [{ name: 'SkyBound Travel', url: BASE_URL }],
  creator: 'SkyBound Travel',
  publisher: 'SkyBound Travel',
  category: 'Travel & Tourism',
  generator: 'Next.js',
  referrer: 'origin-when-cross-origin',
  applicationName: 'SkyBound Travel',

  alternates: {
    canonical: BASE_URL,
    languages: {
      'en-US': `${BASE_URL}/en-US`,
      'en-GB': `${BASE_URL}/en-GB`,
    },
  },

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'SkyBound Travel',
    title: 'SkyBound Travel | #1 Travel Agency – Flights, Tours & Holiday Packages',
    description:
      'Discover breathtaking destinations, exclusive travel deals, and unforgettable experiences. Book flights, tours & vacation packages with SkyBound Travel today!',
    images: [
      {
        url: `${BASE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'SkyBound Travel – Explore the World Without Limits',
        type: 'image/jpeg',
      },
      {
        url: `${BASE_URL}/og-image-square.jpg`,
        width: 600,
        height: 600,
        alt: 'SkyBound Travel',
        type: 'image/jpeg',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    site: '@SkyboundTravel',
    creator: '@SkyboundTravel',
    title: 'SkyBound Travel | Flights, Tours & Holiday Packages',
    description:
      'Your trusted travel agency for affordable flights, luxury tours & unforgettable vacation packages. Book your dream trip today!',
    images: [`${BASE_URL}/og-image.jpg`],
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png',  media: '(prefers-color-scheme: dark)'  },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
    shortcut: '/favicon.ico',
  },

  verification: {
    google: 'YOUR_GOOGLE_SEARCH_CONSOLE_CODE',
    yandex: 'YOUR_YANDEX_CODE',
    other: {
      'msvalidate.01': 'YOUR_BING_WEBMASTER_CODE',
    },
  },

  // ✅ Points to manifest.json
  manifest: '/manifest.json',

  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SkyBound Travel',
  },

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* ✅ Explicit manifest.json link */}
        <link rel="manifest" href="/manifest.json" />

        {/* ✅ PWA theme color */}
        <meta name="theme-color" content="#7C3AED" />

        {/* ✅ iOS PWA support */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="SkyBound Travel" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />

        {/* ── JSON-LD Structured Data ── */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                '@context': 'https://schema.org',
                '@type': ['TravelAgency', 'LocalBusiness'],
                name: 'SkyBound Travel',
                url: BASE_URL,
                logo: `${BASE_URL}/logo.png`,
                image: `${BASE_URL}/og-image.jpg`,
                description:
                  'SkyBound Travel is a full-service travel agency offering affordable flights, holiday packages, honeymoon tours, cruise deals and luxury vacations worldwide.',
                telephone: '+1-800-000-0000',
                email: 'hello@skyboundtravel.com',
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: '123 Travel Street',
                  addressLocality: 'New York',
                  addressRegion: 'NY',
                  postalCode: '10001',
                  addressCountry: 'US',
                },
                geo: {
                  '@type': 'GeoCoordinates',
                  latitude: 40.7128,
                  longitude: -74.0060,
                },
                openingHoursSpecification: [
                  {
                    '@type': 'OpeningHoursSpecification',
                    dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'],
                    opens: '09:00',
                    closes: '18:00',
                  },
                  {
                    '@type': 'OpeningHoursSpecification',
                    dayOfWeek: 'Saturday',
                    opens: '10:00',
                    closes: '15:00',
                  },
                ],
                sameAs: [
                  'https://www.facebook.com/skyboundtravel',
                  'https://www.instagram.com/skyboundtravel',
                  'https://twitter.com/skyboundtravel',
                  'https://www.linkedin.com/company/skyboundtravel',
                ],
                priceRange: '$$',
                currenciesAccepted: 'USD, EUR, GBP',
                paymentAccepted: 'Credit Card, Debit Card, PayPal, Bank Transfer',
              },
              {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: 'SkyBound Travel',
                url: BASE_URL,
                potentialAction: {
                  '@type': 'SearchAction',
                  target: {
                    '@type': 'EntryPoint',
                    urlTemplate: `${BASE_URL}/search?q={search_term_string}`,
                  },
                  'query-input': 'required name=search_term_string',
                },
              },
              {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: [
                  {
                    '@type': 'Question',
                    name: 'What travel packages does SkyBound Travel offer?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'SkyBound Travel offers a wide range of packages including beach vacations, honeymoon packages, adventure tours, family holidays, group travel, cruise deals, and all-inclusive luxury resorts.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'How do I book a trip with SkyBound Travel?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'You can book online directly on our website, call our 24/7 travel hotline, or visit one of our local offices. Our travel experts are always ready to help you plan your perfect trip.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Does SkyBound Travel offer last-minute deals?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Yes! We regularly publish last-minute travel deals on our Deals page. Subscribe to our newsletter to get exclusive offers delivered straight to your inbox.',
                    },
                  },
                  {
                    '@type': 'Question',
                    name: 'Is travel insurance included in SkyBound Travel packages?',
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: 'Select packages include complimentary travel insurance. We also offer optional comprehensive travel insurance plans that cover trip cancellation, medical emergencies, and lost luggage.',
                    },
                  },
                ],
              },
            ]),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <TokenBridge />
          <CartProvider>
            <ConditionalLayout>
              {children}
            </ConditionalLayout>
          </CartProvider>
        </AuthProvider>
        <Toaster />
        <FloatingSocialBar />
        <Analytics />
      </body>
    </html>
  )
}