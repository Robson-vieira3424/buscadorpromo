import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Category, WatchSummary } from '../api/types'
import { Sparkline } from '../components/charts'
import { ProductImage } from '../components/ProductImage'
import { Button, Card, CategoryTag, ErrorBox, Loading, Notice, PageHeader, Pill, StatCard } from '../components/ui'
import { useHistories, useRunAll, useSummary } from '../hooks/api'
import { brl, CATEGORY_LABEL, relativeTime, toNumber } from '../lib/format'
import { itemStatus } from '../lib/status'

const FILTERS: Array<'TODOS' | Category> = ['TODOS', 'GPU', 'SSD', 'CPU', 'OTHER']

export function PainelPage() {
  const summary = useSummary()
  const runAll = useRunAll()
  const navigate = useNavigate()
  const [cat, setCat] = useState<'TODOS' | Category>('TODOS')

  const items = useMemo(() => (summary.data ?? []).filter((w) => cat === 'TODOS' || w.category === cat), [summary.data, cat])
  const histories = useHistories(items.map((w) => w.id))
  const all = summary.data ?? []
  const present = FILTERS.filter((f) => f === 'TODOS' || all.some((w) => w.category === f))

  const runReport = runAll.data
    ? `Rodada concluída: ${runAll.data.length} itens, ${runAll.data.filter((r) => r.alerted).length} alerta(s), ${runAll.data.filter((r) => r.error).length} erro(s).`
    : null

  return (
    <>
      <PageHeader
        title="Itens monitorados"
        subtitle="Menor preço em estoque de cada item, já com o melhor cupom quando houver."
        actions={
          <>
            <Button icon="refresh" loading={runAll.isPending} onClick={() => runAll.mutate()}>
              {runAll.isPending ? 'Rodando…' : 'Rodar todos agora'}
            </Button>
            <Button variant="primary" icon="plus" onClick={() => navigate('/novo')}>
              Novo item
            </Button>
          </>
        }
      />

      {runAll.isPending && <Notice>Checando loja por loja. Pode levar alguns segundos por item.</Notice>}
      {runReport && <Notice>{runReport}</Notice>}
      {runAll.isError && <ErrorBox error={runAll.error} />}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-3">
        <StatCard label="Itens ativos" value={all.filter((w) => w.active).length} />
        <StatCard label="Abaixo do alvo agora" value={all.filter((w) => w.active && w.belowTarget).length} tone="accent" />
        <StatCard label="Com cupom valendo" value={all.filter((w) => w.coupon).length} />
        <StatCard label="Com erro na última coleta" value={all.filter((w) => w.lastError).length} tone="danger" />
      </div>

      {present.length > 2 && (
        <div role="group" aria-label="Filtrar por categoria" className="flex flex-wrap gap-2">
          {present.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={cat === f}
              onClick={() => setCat(f)}
              className={`min-h-9 rounded-full border px-3.5 text-[13px] ${cat === f ? 'border-accent bg-accent font-semibold text-on-accent' : 'border-line-strong font-medium text-soft hover:border-[#4A5565]'}`}
            >
              {f === 'TODOS' ? 'Todos' : CATEGORY_LABEL[f]}
            </button>
          ))}
        </div>
      )}

      {summary.isPending && <Loading />}
      {summary.isError && <ErrorBox error={summary.error} onRetry={() => summary.refetch()} />}
      {summary.isSuccess && all.length === 0 && (
        <Card className="flex flex-col items-start gap-3 p-6">
          <p className="text-[15px] font-semibold">Nada monitorado ainda.</p>
          <p className="text-sm text-muted">Cadastre o link de um produto ou uma busca no Mercado Livre para começar.</p>
          <Button variant="primary" icon="plus" onClick={() => navigate('/novo')}>Novo item</Button>
        </Card>
      )}

      <ul className="flex flex-col gap-2.5">
        {items.map((w, i) => (
          <li key={w.id}>
            <ItemRow w={w} prices={(histories[i]?.data ?? []).map((p) => toNumber(p.finalPrice) ?? toNumber(p.price) ?? 0)} />
          </li>
        ))}
      </ul>
    </>
  )
}

function ItemRow({ w, prices }: { w: WatchSummary; prices: number[] }) {
  const status = itemStatus(w)
  const hasCoupon = w.coupon && w.last?.price != null && w.finalPrice != null && w.finalPrice < w.last.price
  return (
    <Link
      to={`/itens/${w.id}`}
      className={`flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl border border-line bg-surface px-5 py-4 text-fg hover:border-[#4A5565] hover:text-fg ${w.active ? '' : 'opacity-70'}`}
    >
      <div className="flex min-w-0 flex-[3_1_280px] items-center gap-4">
        <ProductImage src={w.last?.imageUrl} alt={w.last?.title ?? w.name} category={w.category} size={64} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryTag>{CATEGORY_LABEL[w.category]}</CategoryTag>
            <span className="text-xs text-muted">
              {w.type === 'SEARCH' ? 'Busca' : 'Produto'} · {w.last?.store ?? '—'} · {relativeTime(w.lastCheckedAt)}
            </span>
          </div>
          <span className="text-base font-semibold">{w.name}</span>
        </div>
      </div>
      <div className="hidden lg:block">
        <Sparkline values={prices} />
      </div>
      <div className="flex flex-[1_1_300px] items-center justify-between gap-4 sm:justify-end">
        <div className="flex flex-col items-start gap-1 sm:items-end sm:text-right">
          {hasCoupon && <span className="font-mono text-xs text-faint line-through">{brl(w.last!.price)}</span>}
          <span className="font-mono text-xl font-semibold">{brl(w.finalPrice)}</span>
          <span className="text-xs text-muted">
            {hasCoupon ? `com ${w.coupon!.code ?? 'cupom'} · ` : ''}alvo {brl(w.targetPrice)}
          </span>
        </div>
        <div className="flex justify-end sm:w-[150px]">
          <Pill tone={status.tone}>{status.label}</Pill>
        </div>
      </div>
    </Link>
  )
}
