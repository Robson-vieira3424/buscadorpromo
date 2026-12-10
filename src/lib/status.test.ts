import { describe, expect, it } from 'vitest'
import type { WatchSummary } from '../api/types'
import { itemStatus } from './status'

const base: WatchSummary = {
  id: 1, name: 'RX', category: 'GPU', type: 'PRODUCT_URL', url: 'https://k.com', query: null, mustInclude: [], mustExclude: [],
  targetPrice: 3300, dropPercent: 8, active: true, lastCheckedAt: null, lastError: null, createdAt: '2026-12-01T00:00:00Z',
  last: { title: 'RX', url: 'https://k.com', store: 'kabum', imageUrl: null, inStock: true, price: 3499.9, collectedAt: '2026-12-10T00:00:00Z' },
  finalPrice: 3499.9, coupon: null, gapToTarget: 199.9, belowTarget: false,
}

describe('itemStatus', () => {
  it('mostra quanto falta', () => expect(itemStatus(base).label).toBe('faltam R$ 199,90'))
  it('abaixo do alvo', () => expect(itemStatus({ ...base, belowTarget: true }).kind).toBe('below'))
  it('erro vem antes do preço', () => expect(itemStatus({ ...base, belowTarget: true, lastError: 'HTTP 403' }).kind).toBe('error'))
  it('pausado vem antes de tudo', () => expect(itemStatus({ ...base, active: false, lastError: 'x' }).kind).toBe('paused'))
  it('sem coleta ainda', () => expect(itemStatus({ ...base, last: null }).kind).toBe('waiting'))
  it('sem alvo, só queda', () => expect(itemStatus({ ...base, targetPrice: null, gapToTarget: null }).label).toBe('avisa se cair 8%'))
})
