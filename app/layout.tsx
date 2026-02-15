import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Fluid Focus',
  description: 'Reduce signal-to-noise. One step at a time.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  )
}
