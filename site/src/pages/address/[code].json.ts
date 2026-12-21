// The wards, communes and special zones of one province as JSON: [[code, name], …] in name
// order. /address/01.json is Hà Nội. The plain-HTML address example fetches these.
import type { APIRoute } from 'astro'

import { PROVINCES, loadWards } from '@/registry/vui/lib/vn-address'

export const getStaticPaths = () => PROVINCES.map(({ code }) => ({ params: { code } }))

export const GET: APIRoute = async ({ params }) => Response.json((await loadWards(params.code!)).map(({ code, name }) => [code, name]))
