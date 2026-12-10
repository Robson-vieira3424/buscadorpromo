/** Tipos espelhando o buscador-api (Prisma). Decimal do Prisma chega como string no JSON. */
export type Money = number | string

export type Category = 'GPU' | 'SSD' | 'CPU' | 'OTHER'
export type WatchType = 'PRODUCT_URL' | 'SEARCH'
export type CouponConfidence = 'CONFIRMED' | 'PROBABLE'
export type CouponState = 'PENDING' | 'ACTIVE' | 'EXPIRES_SOON' | 'EXPIRED' | 'IGNORED'
export type CouponStatus = 'PENDING' | 'ACTIVE' | 'IGNORED' | 'EXPIRED'

export interface Watch {
  id: number
  name: string
  category: Category
  type: WatchType
  url: string | null
  query: string | null
  mustInclude: string[]
  mustExclude: string[]
  targetPrice: Money | null
  dropPercent: number | null
  active: boolean
  lastCheckedAt: string | null
  lastError: string | null
  createdAt: string
}

/** GET /watches/summary */
export interface WatchSummary extends Omit<Watch, 'targetPrice'> {
  targetPrice: number | null
  last: {
    title: string
    url: string
    store: string
    imageUrl: string | null
    inStock: boolean
    price: number | null
    collectedAt: string
  } | null
  finalPrice: number | null
  coupon: {
    id: number
    code: string | null
    rule: string
    discount: number
    confidence: CouponConfidence
    validUntil: string | null
    state: CouponState
  } | null
  gapToTarget: number | null
  belowTarget: boolean
}

/** GET /watches/:id/history */
export interface PricePoint {
  price: Money
  finalPrice: Money | null
  couponConfidence: CouponConfidence | null
  coupon: { id: number; code: string | null } | null
  title: string
  store: string
  url: string
  inStock: boolean
  imageUrl: string | null
  collectedAt: string
}

export interface Alert {
  id: number
  watchId: number
  price: Money
  originalPrice: Money | null
  couponCode: string | null
  url: string
  reason: string
  sentAt: string
}

/** POST /monitor/run/:id */
export interface CheckResult {
  watchId: number
  name: string
  offers: number
  best?: {
    title: string
    price: number
    url: string
    store: string
    inStock: boolean
    imageUrl?: string
    finalPrice: number
    coupon?: { id: number; code: string | null; discount: number; confidence: string }
  }
  alerted?: string
  error?: string
}

export interface WatchInput {
  name: string
  category?: Category
  type: WatchType
  url?: string
  query?: string
  mustInclude?: string[]
  mustExclude?: string[]
  /** null limpa o valor no PATCH */
  targetPrice?: number | null
  dropPercent?: number | null
  active?: boolean
}

export interface Coupon {
  id: number
  code: string | null
  store: string
  title: string
  discountType: 'PERCENT' | 'FIXED'
  value: number
  minPurchase: number | null
  maxDiscount: number | null
  scope: 'LISTED' | 'SITEWIDE' | 'CATEGORY' | 'UNKNOWN'
  categories: Category[]
  excludes: string[]
  selectionUrl: string | null
  productCount: number
  appliesOnPix: boolean
  validUntil: string | null
  status: CouponStatus
  source: 'MANUAL' | 'KABUM' | 'CUPONOMIA' | 'PROMOBIT' | 'OTHER'
  sourceUrl: string | null
  rule: string
  state: CouponState
  lastSeenAt: string
  createdAt: string
}

export interface CouponInput {
  code?: string
  store: string
  rule?: string
  validUntil?: string
  status?: CouponStatus
}

/** GET /coupons/active-products */
export interface CouponProduct {
  watchId: number
  name: string
  category: Category
  title: string
  url: string
  store: string
  imageUrl: string | null
  price: number
  discount: number
  finalPrice: number
  targetPrice: number | null
  belowTarget: boolean
  confidence: CouponConfidence
  coupon: { id: number; code: string | null; title: string; rule: string; validUntil: string | null; state: CouponState; appliesOnPix: boolean; sourceUrl: string | null }
  collectedAt: string
}

/** POST /coupons/discover */
export interface DiscoveryReport {
  source: string
  url: string
  status: 'ok' | 'error'
  error?: string
  found: number
  created: number
}
