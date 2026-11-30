import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'دبوس | مش أي دبوس يبقى دبوس!',
  description: 'اكتشف تجربة دبوس المميزة واستمتع بالبرجر والفراخ المقرمشة. تواصل معنا واطلب من دبوس.',
  openGraph: {
    title: 'دبوس | مش أي دبوس يبقى دبوس!',
    description: 'طعم مختلف، قرمشة تحكي حكاية، وبرجر معمول بحب.',
    locale: 'ar_EG',
    type: 'website',
  },
  icons: { icon: '/images/logo_brand.png', apple: '/images/logo_brand.png' },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#fffdfb',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className="light">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
