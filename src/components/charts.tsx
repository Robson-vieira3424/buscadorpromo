import { useId } from 'react'

function points(values: number[], w: number, h: number, pad: number, min: number, max: number) {
  const span = max - min || 1
  const step = values.length > 1 ? (w - 2 * pad) / (values.length - 1) : 0
  return values.map((v, i) => `${(pad + i * step).toFixed(1)},${(pad + (1 - (v - min) / span) * (h - 2 * pad)).toFixed(1)}`).join(' ')
}

export function Sparkline({ values, width = 140, height = 40 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return <div style={{ width, height }} aria-hidden="true" />
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="shrink-0">
      <polyline points={points(values, width, height, 3, Math.min(...values), Math.max(...values))} fill="none" stroke="#6B7A8C" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  )
}

/** Menor preço por coleta, com a linha tracejada do alvo e, se houver, o preço com cupom. */
export function PriceChart({ prices, finalPrices, target, label }: { prices: number[]; finalPrices?: (number | null)[]; target: number | null; label: string }) {
  const id = useId()
  const W = 720, H = 240, PAD = 12
  const withCoupon = finalPrices?.some((v, i) => v != null && v < prices[i])
  const all = [...prices, ...(withCoupon ? (finalPrices!.filter((v) => v != null) as number[]) : []), ...(target != null ? [target] : [])]
  if (prices.length < 2) {
    return <p className="py-16 text-center text-sm text-muted">Ainda não há coletas suficientes para o gráfico.</p>
  }
  const lo = Math.min(...all) * 0.985, hi = Math.max(...all) * 1.015
  const ty = target != null ? PAD + (1 - (target - lo) / (hi - lo)) * (H - 2 * PAD) : null
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-labelledby={id} className="block h-60 w-full">
      <title id={id}>{label}</title>
      {[60, 120, 180].map((y) => <line key={y} x1={0} x2={W} y1={y} y2={y} stroke="#1E242D" strokeWidth={1} />)}
      {ty != null && <line x1={0} x2={W} y1={ty} y2={ty} stroke="var(--color-accent)" strokeWidth={1.5} strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />}
      {withCoupon && (
        <polyline points={points(finalPrices!.map((v, i) => v ?? prices[i]), W, H, PAD, lo, hi)} fill="none" stroke="var(--color-ok)" strokeWidth={1.5} strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
      )}
      <polyline points={points(prices, W, H, PAD, lo, hi)} fill="none" stroke="var(--color-fg)" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
