import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ApiError } from '../api/client'
import { Icon, type IconName } from './Icon'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent border-accent text-on-accent hover:bg-accent-hover hover:border-accent-hover',
  secondary: 'bg-raised border-line-strong text-fg hover:border-[#4A5565]',
  ghost: 'bg-transparent border-transparent text-muted hover:text-fg',
  danger: 'bg-transparent border-danger-line text-danger hover:border-danger',
}

export function Button({ variant = 'secondary', icon, loading, children, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconName; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border px-[18px] text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
      {icon && <Icon name={icon} size={16} className={loading ? 'animate-spin' : ''} />}
      {children}
    </button>
  )
}

export function Card({ children, className = '', as: Tag = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article'; 'aria-label'?: string }) {
  return <Tag {...rest} className={`rounded-xl border border-line bg-surface ${className}`}>{children}</Tag>
}

export function StatCard({ label, value, tone }: { label: string; value: ReactNode; tone?: 'accent' | 'danger' }) {
  const color = tone === 'accent' ? 'text-accent' : tone === 'danger' ? 'text-danger' : 'text-fg'
  return (
    <Card className="flex flex-col gap-1.5 px-[18px] py-4">
      <span className="text-[13px] text-muted">{label}</span>
      <span className={`font-mono text-[26px] font-semibold leading-tight ${color}`}>{value}</span>
    </Card>
  )
}

export function Pill({ tone = 'neutral', children }: { tone?: 'accent' | 'neutral' | 'danger' | 'warn' | 'ok'; children: ReactNode }) {
  const cls = {
    accent: 'bg-accent text-on-accent border-accent font-semibold',
    neutral: 'border-line-strong text-soft',
    danger: 'border-danger-line text-danger font-semibold',
    warn: 'border-[#7A5A1E] text-warn font-semibold',
    ok: 'border-[#2E5A44] text-ok font-semibold',
  }[tone]
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs ${cls}`}>{children}</span>
}

export function CategoryTag({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-[#222A34] px-[7px] py-[3px] font-mono text-[11px] font-semibold text-soft">{children}</span>
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[32px] font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </header>
  )
}

export function Loading({ label = 'Carregando…' }: { label?: string }) {
  return <p role="status" className="py-10 text-center text-sm text-muted">{label}</p>
}

export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const msg = error instanceof ApiError || error instanceof Error ? error.message : 'Algo deu errado.'
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 border-danger-line px-[18px] py-3.5">
      <div role="alert" className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-danger">Não deu certo</span>
        <span className="font-mono text-[13px] text-soft">{msg}</span>
      </div>
      {onRetry && <Button onClick={onRetry} icon="refresh">Tentar de novo</Button>}
    </Card>
  )
}

export function Notice({ title, children, tone = 'accent' }: { title?: string; children: ReactNode; tone?: 'accent' | 'danger' }) {
  return (
    <Card className={`flex flex-col gap-1.5 px-[18px] py-3.5 ${tone === 'danger' ? 'border-danger-line' : 'border-accent-line'}`}>
      {title && <span className={`text-xs font-semibold uppercase tracking-wider ${tone === 'danger' ? 'text-danger' : 'text-accent'}`}>{title}</span>}
      <div role="status" className="text-sm leading-relaxed">{children}</div>
    </Card>
  )
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
      {children}
      {error ? <span className="text-[13px] text-danger">{error}</span> : hint ? <span className="text-[13px] text-faint">{hint}</span> : null}
    </label>
  )
}

export const inputClass =
  'min-h-11 w-full rounded-[10px] border border-line-strong bg-field px-3 text-sm text-fg placeholder:text-faint focus:outline-2 focus:outline-offset-1 focus:outline-accent aria-[invalid=true]:border-danger-line'
