import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { ToastProvider } from '@/components/ui/ToastProvider'
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister'
import MobileBottomNav from '@/components/MobileBottomNav'
import UpdatePrompt from '@/components/UpdatePrompt'
import WhatsNewBanner from '@/components/WhatsNewBanner'
import './globals.css'

const baseUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: 'Pizzoni',
  description: 'Recensioni social di pizzerie con classifica e pianificazione visite.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#b24a2f' },
    { media: '(prefers-color-scheme: dark)', color: '#e07a52' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID

  return (
    <html lang="it" className="h-full antialiased">
      <body className="flex min-h-full flex-col pb-16 md:pb-0">
        <ServiceWorkerRegister />
        <ToastProvider>{children}</ToastProvider>
        <footer className="mt-auto px-4 pb-5 pt-3 text-center text-xs text-[var(--ink-soft)]">
          © {new Date().getFullYear()} FM Consulting
        </footer>
        <MobileBottomNav />
        {/* Above the bottom bar, below open modals. */}
        <div className="pointer-events-none fixed inset-x-3 bottom-20 z-[90] mx-auto flex max-w-md flex-col gap-2 md:bottom-6">
          <WhatsNewBanner />
          <UpdatePrompt />
        </div>
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
