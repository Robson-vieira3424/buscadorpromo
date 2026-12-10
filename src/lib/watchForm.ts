import type { Category, Watch, WatchInput, WatchType } from '../api/types'
import { moneyInputValue, parseMoneyInput, splitList } from './format'

export interface WatchFormValues {
  name: string
  category: Category
  type: WatchType
  url: string
  query: string
  mustInclude: string
  mustExclude: string
  targetPrice: string
  dropPercent: string
}

export const emptyWatchForm: WatchFormValues = {
  name: '', category: 'GPU', type: 'PRODUCT_URL', url: '', query: '', mustInclude: '', mustExclude: '', targetPrice: '', dropPercent: '',
}

export function watchToForm(w: Watch): WatchFormValues {
  return {
    name: w.name,
    category: w.category,
    type: w.type,
    url: w.url ?? '',
    query: w.query ?? '',
    mustInclude: w.mustInclude.join(', '),
    mustExclude: w.mustExclude.join(', '),
    targetPrice: moneyInputValue(w.targetPrice),
    dropPercent: w.dropPercent == null ? '' : String(w.dropPercent),
  }
}

export type WatchFormErrors = Partial<Record<keyof WatchFormValues, string>>

/** Mesmas regras do CreateWatchDto do backend, para avisar antes de enviar. */
export function validateWatchForm(v: WatchFormValues): { errors: WatchFormErrors; input?: WatchInput } {
  const errors: WatchFormErrors = {}
  if (!v.name.trim()) errors.name = 'Dê um nome para o item.'
  if (v.type === 'PRODUCT_URL') {
    try {
      const u = new URL(v.url.trim())
      if (!/^https?:$/.test(u.protocol)) throw new Error()
    } catch {
      errors.url = 'Cole o link completo do produto (https://…).'
    }
  } else if (!v.query.trim()) {
    errors.query = 'Escreva o que buscar no Mercado Livre.'
  }
  let targetPrice: number | undefined
  if (v.targetPrice.trim()) {
    const n = parseMoneyInput(v.targetPrice)
    if (n == null) errors.targetPrice = 'Use um valor como 1.999,90.'
    else targetPrice = n
  }
  let dropPercent: number | undefined
  if (v.dropPercent.trim()) {
    const n = Number(v.dropPercent.trim().replace('%', ''))
    if (!Number.isInteger(n) || n < 1 || n > 90) errors.dropPercent = 'Use um número inteiro de 1 a 90.'
    else dropPercent = n
  }
  if (targetPrice == null && dropPercent == null && !errors.targetPrice && !errors.dropPercent) {
    errors.targetPrice = 'Defina um preço-alvo ou uma queda em %, senão nenhum alerta é enviado.'
  }
  if (Object.keys(errors).length) return { errors }

  const input: WatchInput = { name: v.name.trim(), category: v.category, type: v.type, targetPrice: targetPrice ?? null, dropPercent: dropPercent ?? null }
  if (v.type === 'PRODUCT_URL') input.url = v.url.trim()
  else {
    input.query = v.query.trim()
    input.mustInclude = splitList(v.mustInclude)
    input.mustExclude = splitList(v.mustExclude)
  }
  return { errors, input }
}
