// The 34 provinces and cities as JSON, for the plain-HTML address example and for anyone
// who wants the list without TypeScript: [{ code, name, kind, formerly? }] in name order.
import type { APIRoute } from 'astro'

import { PROVINCES, sortByName } from '@/registry/vui/lib/vn-address'

export const GET: APIRoute = () => Response.json(sortByName(PROVINCES))
