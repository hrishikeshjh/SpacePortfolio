import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a0f',
}

export const metadata: Metadata = {
  title: 'hrishikesh Jha | full stack developer',
  description: 'full stack dev specializing in AI/ML, robotics, and web dev',
  keywords: ['full stack dev', 'AI', 'ML', 'robotics', 'web dev'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.variable}>{children}</body>
    </html>
  )
}
