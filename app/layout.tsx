import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google'
import { MotionProvider } from '@/components/motion-provider'
import './globals.css'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'The Imposter — the office party game of bluffing',
    template: '%s · The Imposter',
  },
  description:
    'Gather your people, share your clues, and find out who is bluffing. A free multiplayer party game for 3 to 12 players — one phone each, no app needed.',
  applicationName: 'The Imposter',
  keywords: ['party game', 'office game', 'imposter game', 'multiplayer', 'two truths and one lie'],
  openGraph: {
    title: 'The Imposter — think you can spot the imposter?',
    description:
      'A playful multiplayer party game for colleagues. Create a room, share the code, and play on your own phone.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#fff6e9',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmSans.variable} bg-background`}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  )
}
