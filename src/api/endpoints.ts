import { api } from './client'
import type { Alert, CheckResult, Coupon, CouponInput, CouponProduct, CouponStatus, DiscoveryReport, PricePoint, Watch, WatchInput, WatchSummary } from './types'

export const watchesApi = {
  summary: () => api<WatchSummary[]>('/watches/summary'),
  get: (id: number) => api<Watch>(`/watches/${id}`),
  history: (id: number, days = 30) => api<PricePoint[]>(`/watches/${id}/history?days=${days}`),
  alerts: (id: number) => api<Alert[]>(`/watches/${id}/alerts`),
  create: (input: WatchInput) => api<Watch>('/watches', { method: 'POST', json: input }),
  update: (id: number, input: Partial<WatchInput>) => api<Watch>(`/watches/${id}`, { method: 'PATCH', json: input }),
  remove: (id: number) => api<void>(`/watches/${id}`, { method: 'DELETE' }),
}

export const monitorApi = {
  runAll: () => api<CheckResult[]>('/monitor/run', { method: 'POST' }),
  runOne: (id: number, notify = false) => api<CheckResult>(`/monitor/run/${id}?notify=${notify}`, { method: 'POST' }),
  testTelegram: () => api<{ ok: boolean }>('/monitor/test-telegram', { method: 'POST' }),
}

export const couponsApi = {
  list: (statuses?: CouponStatus[]) => api<Coupon[]>(`/coupons${statuses?.length ? `?status=${statuses.join(',')}` : ''}`),
  activeProducts: () => api<CouponProduct[]>('/coupons/active-products'),
  create: (input: CouponInput) => api<Coupon>('/coupons', { method: 'POST', json: input }),
  update: (id: number, input: Partial<CouponInput>) => api<Coupon>(`/coupons/${id}`, { method: 'PATCH', json: input }),
  remove: (id: number) => api<void>(`/coupons/${id}`, { method: 'DELETE' }),
  discover: () => api<DiscoveryReport[]>('/coupons/discover', { method: 'POST' }),
}
