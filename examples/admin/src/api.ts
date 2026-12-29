import { createApi, passwordAuth } from '@homielab/vui-admin'

import { t } from './text'

export const auth = passwordAuth({ baseUrl: '/api', user: '/me', login: '/login', logout: '/logout', description: t.signInHint })
export const api = createApi({ baseUrl: '/api', auth })

export type OrderStatus = 'new' | 'packed' | 'sent' | 'cancelled'

export interface Order {
  id: string
  buyer: string
  phone: string
  address: string
  item: 'hat' | 'bowl' | 'lantern' | 'mat' | 'tea'
  total: number
  status: OrderStatus
  note: string
  created_at: string
}

export interface Week {
  revenue: number
  orders: number
}

export interface Overview {
  week: Week
  week_before: Week
  waiting: number
  days: { date: string; revenue: number }[]
}

export interface Settings {
  email: string
  notify: boolean
}
