import type { Metadata, Viewport } from 'next';
// @ts-ignore - CSS import handled by Next.js
import './globals.css';
import { ClientShell } from '@/components/client-shell';

export const metadata: Metadata = {
  title: { default: 'nutlog — or4acle', template: '%s — nutlog' },
  description: 'A public log of coming. Sessions, edges, streaks, porn, and clips. NSFW.',
  authors: [{ name: 'or4acle' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://or4acle.github.io/nutlog/',
    siteName: 'nutlog',
    title: 'nutlog — or4acle',
    description: 'A public log of coming. Sessions, edges, streaks, porn, and clips. NSFW.',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'nutlog — or4acle',
    description: 'A public log of coming. Sessions, edges, streaks, porn, and clips. NSFW.',
    images: ['/og.png'],
  },
  robots: 'index, follow',
};

export const viewport: Viewport = {
  themeColor: '#0b0b0c',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icons/icon-192.png" sizes="192x192" type="image/png" />
        <link rel="icon" href="/icons/icon-512.png" sizes="512x512" type="image/png" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#0b0b0c" />
      </head>
      <body className="page h-full">
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}