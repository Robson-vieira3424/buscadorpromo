import { useState } from 'react'
import type { Category } from '../api/types'
import { Icon, type IconName } from './Icon'

const FALLBACK: Record<Category, IconName> = { GPU: 'gpu', SSD: 'ssd', CPU: 'cpu', OTHER: 'box' }

/**
 * Foto do produto vinda da loja (JSON-LD/og:image ou thumbnail do ML).
 * Fundo branco porque a maioria das fotos de loja tem fundo branco.
 * Sem foto, ou se a loja bloquear o carregamento, mostra o ícone da categoria.
 */
export function ProductImage({ src, alt, category, size = 56, className = '' }: { src?: string | null; alt: string; category: Category; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false)
  const style = { width: size, height: size }
  if (!src || failed) {
    return (
      <div style={style} className={`grid shrink-0 place-items-center rounded-lg border border-line bg-raised text-faint ${className}`} role="img" aria-label={`Sem foto: ${alt}`}>
        <Icon name={FALLBACK[category]} size={Math.round(size * 0.45)} strokeWidth={1.6} />
      </div>
    )
  }
  return (
    <div style={style} className={`shrink-0 overflow-hidden rounded-lg bg-white p-1 ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  )
}
