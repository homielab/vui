import type { Metadata } from 'next'
import { Alegreya } from 'next/font/google'

import { THEME_INIT_SCRIPT } from '@/lib/vui'
import '@homielab/vietnam-ui-sans/index.css'
import './globals.css'

const display = Alegreya({ subsets: ['latin', 'vietnamese'], variable: '--font-display-vn' })

export const metadata: Metadata = {
  title: 'Vietnam UI · Next.js'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='vi' className={display.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
