// Deploys the documentation site (Astro static output in ./dist) as an
// assets-only Cloudflare Worker: `bun run deploy` (needs CLOUDFLARE_API_TOKEN).
import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'vui',
    compatibilityDate: '2026-12-01',
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page'
    },
    domains: ['vui.homielab.com']
  }
})
