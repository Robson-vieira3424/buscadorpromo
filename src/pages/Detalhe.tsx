import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { CheckResult, Watch } from '../api/types'
import { PriceChart } from '../components/charts'
import { Icon } from '../components/Icon'
import { ProductImage } from '../components/ProductImage'
import { Button, Card, CategoryTag, ErrorBox, Field, inputClass, Loading, Notice, StatCard } from '../components/ui'
import { useDeleteWatch, useHistory, useRunOne, useSummary, useUpdateWatch, useWatch, useWatchAlerts } from '../hooks/api'
import { brl, CATEGORY_LABEL, dateTime, relativeTime, shortDate, toNumber } from '../lib/format'
import { validateWatchForm, watchToForm, type WatchFormErrors, type WatchFormValues } from '../lib/watchForm'

export function DetalhePage() {
  const id = Number(useParams().id)
  const watch = useWatch(id)
  if (!Number.isInteger(id)) return <ErrorBox error={new Error('Item inválido.')} />
  if (watch.isPending) return <Loading />
  if (watch.isError) return <ErrorBox error={watch.error} onRetry={() => watch.refetch()} />
  return <Detalhe watch={watch.data} />
}

function testText(r: CheckResult): string {
  if (r.error) return `Falhou: ${r.error}`
  if (!r.best) return 'Nenhuma oferta em estoque encontrada.'
  const coupon = r.best.coupon ? ` Com o cupom ${r.best.coupon.code ?? '(via link)'}: ${brl(r.best.finalPrice)}.` : ''
  return `${r.offers} oferta(s) lida(s). Melhor: ${brl(r.best.price)} na ${r.best.store}.${coupon} ${r.alerted ? `Dispararia alerta: ${r.alerted}.` : 'Não dispararia alerta agora.'}`
}

function Detalhe({ watch: w }: { watch: Watch }) {
  const navigate = useNavigate()
  const summary = useSummary()
  const history = useHistory(w.id, 30)
  const alerts = useWatchAlerts(w.id)
  const run = useRunOne()
  const update = useUpdateWatch()
  const del = useDeleteWatch()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const s = summary.data?.find((x) => x.id === w.id)
  const points = history.data ?? []
  const prices = points.map((p) => toNumber(p.price) ?? 0)
  const finals = points.map((p) => toNumber(p.finalPrice))
  const target = toNumber(w.targetPrice)
  // média dos 7 dias até a última coleta (mesma janela que o backend usa no alerta por queda)
  const lastAt = points.length ? new Date(points.at(-1)!.collectedAt).getTime() : 0
  const week = points.filter((p) => lastAt - new Date(p.collectedAt).getTime() < 7 * 86_400_000).map((p) => toNumber(p.price) ?? 0)
  const avg7 = week.length ? week.reduce((a, b) => a + b, 0) / week.length : null
  const image = s?.last?.imageUrl ?? [...points].reverse().find((p) => p.imageUrl)?.imageUrl
  const title = s?.last?.title ?? points.at(-1)?.title

  return (
    <>
      <Link to="/" className="flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
        <Icon name="back" /> Itens monitorados
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 flex-wrap items-start gap-5">
          <ProductImage src={image} alt={title ?? w.name} category={w.category} size={120} className="rounded-xl" />
          <div className="flex min-w-0 max-w-[560px] flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryTag>{CATEGORY_LABEL[w.category]}</CategoryTag>
              <span className="text-[13px] text-muted">{w.type === 'SEARCH' ? `Busca no Mercado Livre · “${w.query}”` : 'Página de produto'}</span>
            </div>
            <h1 className="font-display text-[30px] font-bold leading-tight tracking-tight">{w.name}</h1>
            {title && title !== w.name && <span className="text-[13px] text-soft">{title}</span>}
            <span className="flex flex-wrap gap-x-3 text-[13px] text-muted">
              <span>Última coleta {relativeTime(w.lastCheckedAt)}</span>
              {(s?.last?.url ?? w.url) && (
                <a href={s?.last?.url ?? w.url!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                  Abrir na loja <Icon name="external" size={13} />
                </a>
              )}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button icon="play" loading={run.isPending} onClick={() => run.mutate({ id: w.id, notify: false })}>
            Testar sem notificar
          </Button>
          <Button aria-pressed={w.active} loading={update.isPending && update.variables?.input.active !== undefined} onClick={() => update.mutate({ id: w.id, input: { active: !w.active } })}>
            <span className={`size-2 rounded-full ${w.active ? 'bg-ok' : 'bg-[#6B7A8C]'}`} />
            {w.active ? 'Monitorando' : 'Pausado'}
          </Button>
        </div>
      </header>

      {w.lastError && (
        <Notice tone="danger" title="A última coleta falhou">
          <span className="font-mono text-[13px] text-soft">{w.lastError}</span>
        </Notice>
      )}
      {run.isSuccess && <Notice title="Leitura de teste · sem notificar">{testText(run.data)}</Notice>}
      {run.isError && <ErrorBox error={run.error} />}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(180px,100%),1fr))] gap-3">
        <StatCard label={s?.coupon ? 'Preço com cupom' : 'Preço atual'} value={brl(s?.finalPrice ?? prices.at(-1))} />
        <StatCard label="Seu alvo" value={brl(target)} tone="accent" />
        <StatCard label="Média 7 dias" value={brl(avg7)} />
        <StatCard label="Menor em 30 dias" value={brl(prices.length ? Math.min(...prices) : null)} />
      </div>

      {s?.coupon && (
        <Notice title={`Cupom ${s.coupon.code ?? 'via link'} · ${s.coupon.confidence === 'CONFIRMED' ? 'confirmado' : 'provável, confira no carrinho'}`}>
          {s.coupon.rule}. Desconto de {brl(s.coupon.discount)}: {brl(s.last?.price)} → <b className="font-mono">{brl(s.finalPrice)}</b>
          {s.coupon.validUntil ? ` · válido até ${shortDate(s.coupon.validUntil)}` : ''}.
        </Notice>
      )}

      <Card as="section" aria-label="Histórico de preço" className="flex flex-col gap-3 px-5 pb-3.5 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Histórico de preço · 30 dias</h2>
          <div className="flex flex-wrap gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-3.5 bg-fg" />Menor preço</span>
            {finals.some((v, i) => v != null && v < prices[i]) && <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-dotted border-ok" />Com cupom</span>}
            {target != null && <span className="flex items-center gap-1.5"><span className="w-3.5 border-t-2 border-dashed border-accent" />Alvo</span>}
          </div>
        </div>
        {history.isPending ? <Loading /> : history.isError ? <ErrorBox error={history.error} /> : <PriceChart prices={prices} finalPrices={finals} target={target} label={`Menor preço de ${w.name} por coleta nos últimos 30 dias`} />}
        {points.length > 1 && (
          <div className="flex justify-between font-mono text-[11px] text-faint">
            <span>{shortDate(points[0].collectedAt)}</span>
            <span>máx. {brl(Math.max(...prices))}</span>
            <span>{shortDate(points.at(-1)!.collectedAt)}</span>
          </div>
        )}
      </Card>

      <div className="flex flex-wrap items-start gap-4">
        <RulesForm key={`${w.id}-${w.targetPrice}-${w.dropPercent}-${w.mustInclude}-${w.mustExclude}`} watch={w} />
        <Card as="section" aria-label="Últimas coletas" className="flex min-w-0 flex-[2_1_380px] flex-col gap-3 p-5">
          <h2 className="font-display text-lg font-semibold">Últimas coletas</h2>
          {points.length === 0 ? (
            <p className="text-sm text-muted">Nenhuma coleta nos últimos 30 dias.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted">
                    <th className="py-2 pr-2 font-semibold">Data</th>
                    <th className="p-2 font-semibold">Loja</th>
                    <th className="p-2 font-semibold">Estoque</th>
                    <th className="py-2 pl-2 text-right font-semibold">Preço</th>
                  </tr>
                </thead>
                <tbody>
                  {[...points].reverse().slice(0, 8).map((p) => (
                    <tr key={p.collectedAt} className="border-t border-[#1E242D]">
                      <td className="py-2.5 pr-2 font-mono text-[13px] text-soft">{dateTime(p.collectedAt)}</td>
                      <td className="p-2">{p.store}</td>
                      <td className={`p-2 ${p.inStock ? 'text-ok' : 'text-warn'}`}>{p.inStock ? 'Em estoque' : 'Sem estoque'}</td>
                      <td className="py-2.5 pl-2 text-right font-mono font-semibold">
                        {p.finalPrice != null && toNumber(p.finalPrice)! < toNumber(p.price)! ? (
                          <>
                            <span className="mr-2 text-xs font-medium text-faint line-through">{brl(p.price)}</span>
                            {brl(p.finalPrice)}
                          </>
                        ) : (
                          brl(p.price)
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Card as="section" aria-label="Alertas deste item" className="flex flex-col gap-3 p-5">
        <h2 className="font-display text-lg font-semibold">Alertas enviados deste item</h2>
        {alerts.data?.length ? (
          <ul className="flex flex-col">
            {alerts.data.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#1E242D] py-2.5 text-sm first:border-t-0">
                <span className="font-mono text-[13px] text-soft">{dateTime(a.sentAt)}</span>
                <span className="flex-1 text-soft">{a.reason}{a.couponCode ? ` · cupom ${a.couponCode}` : ''}</span>
                <span className="font-mono font-semibold text-accent">{brl(a.price)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{alerts.isPending ? 'Carregando…' : 'Nenhum alerta enviado ainda.'}</p>
        )}
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        {!confirmDelete ? (
          <Button variant="danger" icon="trash" onClick={() => setConfirmDelete(true)}>Excluir item</Button>
        ) : (
          <>
            <span className="text-sm text-soft">Excluir também apaga o histórico e os alertas deste item.</span>
            <Button variant="danger" loading={del.isPending} onClick={() => del.mutate(w.id, { onSuccess: () => navigate('/') })}>Confirmar exclusão</Button>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>Cancelar</Button>
          </>
        )}
        {del.isError && <ErrorBox error={del.error} />}
      </div>
    </>
  )
}

function RulesForm({ watch: w }: { watch: Watch }) {
  const update = useUpdateWatch()
  const [values, setValues] = useState<WatchFormValues>(() => watchToForm(w))
  const [errors, setErrors] = useState<WatchFormErrors>({})
  const [saved, setSaved] = useState(false)
  const set = (k: keyof WatchFormValues) => (e: ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    setSaved(false)
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    const { errors, input } = validateWatchForm(values)
    setErrors(errors)
    if (!input) return
    update.mutate({ id: w.id, input }, { onSuccess: () => setSaved(true) })
  }
  return (
    <Card as="section" aria-label="Regras de alerta" className="flex-[1_1_300px]">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4 p-5">
        <h2 className="font-display text-lg font-semibold">Regras de alerta</h2>
        <Field label="Preço-alvo (R$)" error={errors.targetPrice}>
          <input className={`${inputClass} font-mono`} inputMode="decimal" value={values.targetPrice} onChange={set('targetPrice')} aria-invalid={!!errors.targetPrice} />
        </Field>
        <Field label="Queda vs. média de 7 dias (%)" error={errors.dropPercent}>
          <input className={`${inputClass} font-mono`} inputMode="numeric" value={values.dropPercent} onChange={set('dropPercent')} aria-invalid={!!errors.dropPercent} />
        </Field>
        {w.type === 'SEARCH' && (
          <>
            <Field label="Precisa conter" hint="Separe por vírgula.">
              <input className={inputClass} value={values.mustInclude} onChange={set('mustInclude')} />
            </Field>
            <Field label="Ignorar anúncios com" hint="Separe por vírgula.">
              <input className={inputClass} value={values.mustExclude} onChange={set('mustExclude')} />
            </Field>
          </>
        )}
        <p className="text-[13px] leading-relaxed text-muted">
          Avisa se o preço final ficar no alvo ou abaixo, ou cair esse percentual abaixo da média (com 3 coletas ou mais). Dentro do intervalo de espera só repete se cair mais.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="submit" variant="primary" loading={update.isPending}>Salvar</Button>
          {saved && <span role="status" className="text-[13px] text-accent">Salvo.</span>}
        </div>
        {update.isError && <ErrorBox error={update.error} />}
      </form>
    </Card>
  )
}
