import type { WatchSummary } from '../api/types'
import { brl } from './format'

export type StatusKind = 'below' | 'error' | 'paused' | 'waiting' | 'outOfStock' | 'gap' | 'dropOnly'
export interface ItemStatus { kind: StatusKind; label: string; tone: 'accent' | 'neutral' | 'danger' | 'warn' }

/** O selo que aparece em cada item do painel. A ordem importa: problema antes de preço. */
export function itemStatus(w: WatchSummary): ItemStatus {
  if (!w.active) return { kind: 'paused', label: 'Pausado', tone: 'neutral' }
  if (w.lastError) return { kind: 'error', label: 'Erro na coleta', tone: 'danger' }
  if (!w.last) return { kind: 'waiting', label: 'Aguardando 1ª coleta', tone: 'neutral' }
  if (!w.last.inStock) return { kind: 'outOfStock', label: 'Sem estoque', tone: 'warn' }
  if (w.belowTarget) return { kind: 'below', label: 'Abaixo do alvo', tone: 'accent' }
  if (w.gapToTarget != null) return { kind: 'gap', label: `faltam ${brl(w.gapToTarget)}`, tone: 'neutral' }
  return { kind: 'dropOnly', label: w.dropPercent ? `avisa se cair ${w.dropPercent}%` : 'sem regra de alerta', tone: 'neutral' }
}
