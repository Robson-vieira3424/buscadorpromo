import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import type { Coupon, CouponState } from '../api/types'
import { ProductImage } from '../components/ProductImage'
import { Button, Card, ErrorBox, Field, inputClass, Loading, Notice, PageHeader, Pill } from '../components/ui'
import { useCouponProducts, useCoupons, useCreateCoupon, useDeleteCoupon, useDiscoverCoupons, useSummary, useUpdateCoupon } from '../hooks/api'
import { brl, shortDate } from '../lib/format'

const STATE: Record<CouponState, { label: string; tone: 'ok' | 'warn' | 'neutral' | 'accent' }> = {
  ACTIVE: { label: 'Ativo', tone: 'ok' },
  EXPIRES_SOON: { label: 'Vence em menos de 1 dia', tone: 'warn' },
  PENDING: { label: 'Para revisar', tone: 'accent' },
  IGNORED: { label: 'Ignorado', tone: 'neutral' },
  EXPIRED: { label: 'Expirado', tone: 'neutral' },
}
const FILTERS: Array<{ key: 'todos' | CouponState; label: string }> = [
  { key: 'todos', label: 'Todos' },
  { key: 'PENDING', label: 'Para revisar' },
  { key: 'ACTIVE', label: 'Ativos' },
  { key: 'IGNORED', label: 'Ignorados' },
  { key: 'EXPIRED', label: 'Expirados' },
]

export function CuponsPage() {
  const coupons = useCoupons()
  const products = useCouponProducts()
  const discover = useDiscoverCoupons()
  const [filter, setFilter] = useState<'todos' | CouponState>('todos')
  const list = (coupons.data ?? []).filter((c) => filter === 'todos' || c.state === filter || (filter === 'ACTIVE' && c.state === 'EXPIRES_SOON'))

  return (
    <>
      <PageHeader
        title="Cupons"
        subtitle="O alerta usa o preço final: preço da página menos o melhor cupom válido daquela loja."
        actions={<Button icon="refresh" loading={discover.isPending} onClick={() => discover.mutate()}>Buscar cupons agora</Button>}
      />
      {discover.isSuccess && (
        <Notice title="Busca de cupons">
          {discover.data.length === 0
            ? 'Uma busca já estava em andamento. Tente de novo em instantes.'
            : discover.data.map((r) => `${r.source}: ${r.status === 'ok' ? `${r.found} lido(s), ${r.created} novo(s)` : `erro (${r.error})`}`).join(' · ')}
        </Notice>
      )}
      {discover.isError && <ErrorBox error={discover.error} />}

      {products.data && products.data.length > 0 && (
        <Card as="section" aria-label="Produtos com cupom valendo" className="flex flex-col gap-3 border-accent-line p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-accent">Valendo agora nos seus produtos</h2>
          <ul className="flex flex-col">
            {products.data.map((p) => (
              <li key={`${p.watchId}-${p.coupon.id}`} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#1E242D] py-3 first:border-t-0">
                <ProductImage src={p.imageUrl} alt={p.title} category={p.category} size={48} />
                <div className="flex min-w-0 flex-[3_1_240px] flex-col gap-0.5">
                  <Link to={`/itens/${p.watchId}`} className="font-semibold text-fg hover:text-accent">{p.name}</Link>
                  <span className="text-[13px] text-muted">
                    {p.coupon.code ?? 'via link'} · {p.coupon.rule}
                    {p.confidence === 'PROBABLE' ? ' · confira no carrinho' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-sm text-faint line-through">{brl(p.price)}</span>
                  <span className="font-mono text-xl font-semibold">{brl(p.finalPrice)}</span>
                </div>
                {p.belowTarget && <Pill tone="accent">Abaixo do alvo</Pill>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex flex-wrap items-start gap-4">
        <NewCouponForm />
        <div className="flex min-w-0 flex-[2_1_420px] flex-col gap-3">
          <div role="group" aria-label="Filtrar cupons" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`min-h-9 rounded-full border px-3.5 text-[13px] ${filter === f.key ? 'border-accent bg-accent font-semibold text-on-accent' : 'border-line-strong font-medium text-soft hover:border-[#4A5565]'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {coupons.isPending && <Loading />}
          {coupons.isError && <ErrorBox error={coupons.error} onRetry={() => coupons.refetch()} />}
          {coupons.isSuccess && list.length === 0 && <Card className="p-5 text-sm text-muted">Nenhum cupom aqui.</Card>}
          {list.length > 0 && (
            <Card as="section" aria-label="Cupons" className="flex flex-col px-5 py-2">
              {list.map((c) => <CouponRow key={c.id} c={c} />)}
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

function CouponRow({ c }: { c: Coupon }) {
  const update = useUpdateCoupon()
  const del = useDeleteCoupon()
  const st = STATE[c.state]
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3 border-b border-[#1E242D] py-4 last:border-b-0">
      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1">
        <span className="font-mono text-[15px] font-semibold">{c.code ?? 'via link'}</span>
        <span className="text-sm">{c.rule}</span>
        <span className="text-xs text-muted">
          {c.store}
          {c.validUntil ? ` · até ${shortDate(c.validUntil)}` : ''}
          {c.source !== 'MANUAL' ? ` · achado em ${c.source.toLowerCase()}` : ''}
          {c.sourceUrl ? <> · <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer">fonte</a></> : null}
        </span>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Pill tone={st.tone}>{st.label}</Pill>
        <div className="flex gap-1">
          {c.status !== 'ACTIVE' && c.state !== 'EXPIRED' && (
            <Button className="min-h-9 px-3 text-[13px]" loading={update.isPending} onClick={() => update.mutate({ id: c.id, input: { status: 'ACTIVE' } })}>Ativar</Button>
          )}
          {c.status !== 'IGNORED' && c.state !== 'EXPIRED' && (
            <Button variant="ghost" className="min-h-9 px-3 text-[13px]" disabled={update.isPending} onClick={() => update.mutate({ id: c.id, input: { status: 'IGNORED' } })}>Ignorar</Button>
          )}
          <Button variant="ghost" icon="trash" aria-label={`Excluir cupom ${c.code ?? c.title}`} className="min-h-9 px-2.5" loading={del.isPending} onClick={() => del.mutate(c.id)} />
        </div>
      </div>
      {(update.isError || del.isError) && <div className="basis-full"><ErrorBox error={update.error ?? del.error} /></div>}
    </div>
  )
}

function NewCouponForm() {
  const summary = useSummary()
  const create = useCreateCoupon()
  const stores = useMemo(() => [...new Set((summary.data ?? []).map((w) => w.last?.store).filter(Boolean) as string[])], [summary.data])
  const [code, setCode] = useState('')
  const [store, setStore] = useState('')
  const [rule, setRule] = useState('')
  const [validUntil, setValidUntil] = useState('')
  const [activate, setActivate] = useState(true)
  const [error, setError] = useState<string | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!store.trim()) return setError('Informe a loja (o mesmo nome que aparece nos itens, ex.: kabum).')
    if (!rule.trim()) return setError('Descreva o desconto, ex.: 10% até R$ 300, mín. R$ 3.000.')
    setError(null)
    create.mutate(
      { code: code.trim() || undefined, store: store.trim().toLowerCase(), rule: rule.trim(), validUntil: validUntil || undefined, status: activate ? 'ACTIVE' : 'PENDING' },
      { onSuccess: () => { setCode(''); setRule(''); setValidUntil('') } },
    )
  }

  return (
    <Card as="section" aria-label="Novo cupom" className="flex-[1_1_320px]">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4 p-5">
        <h2 className="font-display text-lg font-semibold">Novo cupom</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(130px,100%),1fr))] gap-3.5">
          <Field label="Código" hint="Vazio se vem pelo link.">
            <input className={`${inputClass} font-mono uppercase`} placeholder="KABUM10" value={code} onChange={(e) => setCode(e.target.value)} />
          </Field>
          <Field label="Loja">
            <input className={inputClass} list="lojas" placeholder="kabum" value={store} onChange={(e) => setStore(e.target.value)} />
          </Field>
        </div>
        <datalist id="lojas">{stores.map((s) => <option key={s} value={s} />)}</datalist>
        <Field label="Regra" hint="Em texto livre: 10% até R$ 300, mín. R$ 3.000, só GPU">
          <input className={inputClass} placeholder="10% até R$ 300, mín. R$ 3.000" value={rule} onChange={(e) => setRule(e.target.value)} />
        </Field>
        <Field label="Válido até">
          <input className={`${inputClass} font-mono`} type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
        </Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" checked={activate} onChange={(e) => setActivate(e.target.checked)} className="size-[18px] accent-accent" />
          Já entra no cálculo (ativo)
        </label>
        {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
        {create.isError && <ErrorBox error={create.error} />}
        {create.isSuccess && <p role="status" className="text-[13px] text-accent">Cupom salvo. Os produtos da loja estão sendo checados de novo.</p>}
        <Button type="submit" variant="primary" loading={create.isPending}>Salvar e reavaliar agora</Button>
      </form>
    </Card>
  )
}
