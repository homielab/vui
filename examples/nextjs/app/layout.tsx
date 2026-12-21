import type { Metadata } from 'next'
import { Alegreya, Be_Vietnam_Pro } from 'next/font/google'

import { THEME_INIT_SCRIPT } from '@/lib/vui'
import './globals.css'

const sans = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: ['400', '600'], variable: '--font-sans-vn' })
const display = Alegreya({ subsets: ['latin', 'vietnamese'], variable: '--font-display-vn' })

export const metadata: Metadata = {
  title: 'Vietnam UI · Next.js'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='vi' className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
