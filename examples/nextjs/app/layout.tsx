import type { Metadata } from 'next'

import { THEME_INIT_SCRIPT } from '@/lib/vui'
import '@homielab/vietnam-ui-sans/index.css'
import '@homielab/vietnam-ui-serif/display.css'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vietnam UI · Next.js'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='vi' suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
