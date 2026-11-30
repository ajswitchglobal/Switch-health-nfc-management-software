import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Switch Health | Hospital Workspace',
  description: 'NFC health cards, emergency profiles, and smart appointment queues by AJ Switch Global.',
  generator: 'AJ Switch Global',
  authors: [{ name: 'AJ Switch Global' }],
  creator: 'AJ Switch Global',
  publisher: 'AJ Switch Global',
  applicationName: 'Switch Health',
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: '/icon.svg',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6fafb' },
    { media: '(prefers-color-scheme: dark)', color: '#10161c' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="light bg-background" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  )
}
