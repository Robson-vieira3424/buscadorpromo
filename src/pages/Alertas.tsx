import { Link } from 'react-router'
import { Icon } from '../components/Icon'
import { ProductImage } from '../components/ProductImage'
import { Card, ErrorBox, Loading, PageHeader } from '../components/ui'
import { useAllAlerts, useSummary } from '../hooks/api'
import { brl, dateTime, toNumber } from '../lib/format'

export function AlertasPage() {
  const summary = useSummary()
  const watches = summary.data ?? []
  const results = useAllAlerts(watches.map((w) => w.id))
  const byId = new Map(watches.map((w) => [w.id, w]))
  const alerts = results
    .flatMap((r) => r.data ?? [])
    .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
  const loading = summary.isPending || results.some((r) => r.isPending)
  const failed = summary.error ?? results.find((r) => r.error)?.error

  return (
    <>
      <PageHeader title="Alertas enviados" subtitle="Tudo o que já foi para o seu Telegram, do mais recente ao mais antigo." />
      {failed && <ErrorBox error={failed} onRetry={() => { summary.refetch(); results.forEach((r) => r.refetch()) }} />}
      {loading && <Loading />}
      {!loading && !failed && alerts.length === 0 && <Card className="p-6 text-sm text-muted">Nenhum alerta enviado ainda.</Card>}
      <ul className="flex flex-col gap-2.5">
        {alerts.map((a) => {
          const w = byId.get(a.watchId)
          const original = toNumber(a.originalPrice)
          const price = toNumber(a.price)
          return (
            <li key={a.id}>
              <Card as="article" className="flex flex-wrap items-center gap-x-6 gap-y-3.5 px-5 py-[18px]">
                <div className="flex min-w-24 flex-col gap-0.5 font-mono">
                  <span className="text-[13px] font-semibold">{dateTime(a.sentAt).split(' ')[0]}</span>
                  <span className="text-xs text-muted">{dateTime(a.sentAt).split(' ')[1]}</span>
                </div>
                {w && <ProductImage src={w.last?.imageUrl} alt={w.name} category={w.category} size={48} />}
                <div className="flex min-w-0 flex-[3_1_260px] flex-col gap-1">
                  {w ? <Link to={`/itens/${w.id}`} className="text-[15px] font-semibold text-fg hover:text-accent">{w.name}</Link> : <span className="text-[15px] font-semibold">Item #{a.watchId}</span>}
                  <span className="text-[13px] text-soft">{a.reason}{a.couponCode ? ` · cupom ${a.couponCode}` : ''}</span>
                </div>
                <div className="flex flex-[1_1_120px] flex-col items-end">
                  {original != null && price != null && original > price && <span className="font-mono text-xs text-faint line-through">{brl(original)}</span>}
                  <span className="font-mono text-xl font-semibold text-accent">{brl(price)}</span>
                </div>
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-line-strong bg-raised px-4 text-sm font-semibold text-fg hover:border-[#4A5565] hover:text-fg">
                  Abrir oferta <Icon name="external" size={14} />
                </a>
              </Card>
            </li>
          )
        })}
      </ul>
    </>
  )
}
