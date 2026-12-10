import type { Money } from '../api/types'

export function toNumber(v: Money | null | undefined): number | null {
  if (v == null || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : null
}

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export function brl(v: Money | null | undefined): string {
  const n = toNumber(v)
  return n == null ? '—' : BRL.format(n).replace(/ /g, ' ')
}

/** Lê o que a pessoa digita: "1.999,90", "1999,9", "1999.90", "R$ 2.000". */
export function parseMoneyInput(raw: string): number | null {
  let s = raw.replace(/[^\d.,]/g, '')
  if (!s) return null
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  const n = Number(s)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null
}

/** Valor para preencher um campo de dinheiro: 3300 -> "3300,00". */
export function moneyInputValue(v: Money | null | undefined): string {
  const n = toNumber(v)
  return n == null ? '' : n.toFixed(2).replace('.', ',')
}

export function relativeTime(iso: string | null | undefined, now = new Date()): string {
  if (!iso) return 'nunca'
  const diff = Math.round((now.getTime() - new Date(iso).getTime()) / 60000)
  if (diff < 1) return 'agora há pouco'
  if (diff < 60) return `há ${diff} min`
  const h = Math.floor(diff / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.floor(h / 24)
  return d === 1 ? 'ontem' : `há ${d} dias`
}

const DATE_TIME = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
const DATE = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
export const dateTime = (iso: string) => DATE_TIME.format(new Date(iso)).replace(',', '')
export const shortDate = (iso: string) => DATE.format(new Date(iso))

export const CATEGORY_LABEL = { GPU: 'GPU', SSD: 'SSD', CPU: 'CPU', OTHER: 'Outros' } as const

/** "a, b , ,c" -> ["a","b","c"] */
export function splitList(raw: string): string[] {
  return raw.split(',').map((s) => s.trim()).filter(Boolean)
}
