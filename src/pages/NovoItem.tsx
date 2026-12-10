import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { watchesApi } from '../api/endpoints'
import type { CheckResult } from '../api/types'
import { ProductImage } from '../components/ProductImage'
import { Button, Card, ErrorBox, Field, inputClass, Notice, PageHeader } from '../components/ui'
import { useCreateWatch, useRunOne, useUpdateWatch } from '../hooks/api'
import { brl } from '../lib/format'
import { emptyWatchForm, validateWatchForm, type WatchFormErrors, type WatchFormValues } from '../lib/watchForm'

/**
 * "Testar leitura" precisa de um item salvo (o backend testa por id). Então o teste
 * cria o item pausado, roda POST /monitor/run/:id?notify=false e mostra o que leu.
 * Salvar ativa esse mesmo item; sair sem salvar apaga o rascunho.
 */
export function NovoItemPage() {
  const navigate = useNavigate()
  const create = useCreateWatch()
  const update = useUpdateWatch()
  const run = useRunOne()
  const [values, setValues] = useState<WatchFormValues>(emptyWatchForm)
  const [errors, setErrors] = useState<WatchFormErrors>({})
  const [draftId, setDraftId] = useState<number | null>(null)
  const [result, setResult] = useState<CheckResult | null>(null)
  const draftRef = useRef<number | null>(null)

  // Rascunho criado pelo teste e abandonado: remove ao sair da tela.
  useEffect(() => () => {
    if (draftRef.current != null) void watchesApi.remove(draftRef.current).catch(() => undefined)
  }, [])

  const set = (k: keyof WatchFormValues) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    setResult(null)
  }

  async function test() {
    const { errors, input } = validateWatchForm(values)
    setErrors(errors)
    if (!input) return
    setResult(null)
    try {
      const id = draftId ?? (await create.mutateAsync({ ...input, active: false })).id
      if (draftId != null) await update.mutateAsync({ id, input: { ...input, active: false } })
      setDraftId(id)
      draftRef.current = id
      setResult(await run.mutateAsync({ id, notify: false }))
    } catch {
      /* erro exibido pelos estados das mutations */
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    const { errors, input } = validateWatchForm(values)
    setErrors(errors)
    if (!input) return
    try {
      const id = draftId != null ? (await update.mutateAsync({ id: draftId, input: { ...input, active: true } })).id : (await create.mutateAsync({ ...input, active: true })).id
      draftRef.current = null
      setDraftId(null)
      navigate(`/itens/${id}`)
    } catch {
      /* idem */
    }
  }

  const busy = create.isPending || update.isPending || run.isPending
  const failure = create.error ?? update.error ?? run.error
  const isUrl = values.type === 'PRODUCT_URL'

  return (
    <div className="flex max-w-[760px] flex-col gap-6">
      <PageHeader title="Novo item" subtitle="Monitore a página de um produto em qualquer loja, ou uma busca no Mercado Livre." />

      <div role="group" aria-label="Tipo de monitoramento" className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-3">
        {([
          ['PRODUCT_URL', 'Página de produto', 'Link da KaBuM, Pichau, Terabyte, Amazon…'],
          ['SEARCH', 'Busca no Mercado Livre', 'Menor preço de produto novo para um termo'],
        ] as const).map(([type, title, desc]) => (
          <button
            key={type}
            type="button"
            aria-pressed={values.type === type}
            onClick={() => { setValues((v) => ({ ...v, type })); setResult(null) }}
            className={`flex flex-col gap-1 rounded-xl border bg-surface px-[18px] py-4 text-left ${values.type === type ? 'border-accent' : 'border-line hover:border-[#4A5565]'}`}
          >
            <span className="text-[15px] font-semibold">{title}</span>
            <span className="text-[13px] text-muted">{desc}</span>
          </button>
        ))}
      </div>

      <Card>
        <form onSubmit={save} noValidate className="flex flex-col gap-[18px] p-[22px]">
          <div className="flex flex-wrap gap-4">
            <div className="flex-[2_1_300px]">
              <Field label="Nome" error={errors.name}>
                <input className={inputClass} placeholder="Ex.: RX 9060 XT 16GB - ASRock" value={values.name} onChange={set('name')} aria-invalid={!!errors.name} />
              </Field>
            </div>
            <div className="flex-[1_1_160px]">
              <Field label="Categoria">
                <select className={inputClass} value={values.category} onChange={set('category')}>
                  <option value="GPU">GPU</option>
                  <option value="SSD">SSD</option>
                  <option value="CPU">CPU</option>
                  <option value="OTHER">Outros</option>
                </select>
              </Field>
            </div>
          </div>

          {isUrl ? (
            <Field label="Link do produto" error={errors.url}>
              <input className={inputClass} type="url" placeholder="https://www.kabum.com.br/produto/…" value={values.url} onChange={set('url')} aria-invalid={!!errors.url} />
            </Field>
          ) : (
            <>
              <Field label="Termo de busca" error={errors.query}>
                <input className={inputClass} placeholder="processador ryzen 7 7700" value={values.query} onChange={set('query')} aria-invalid={!!errors.query} />
              </Field>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4">
                <Field label="Precisa conter" hint="Separe por vírgula.">
                  <input className={inputClass} placeholder="7700" value={values.mustInclude} onChange={set('mustInclude')} />
                </Field>
                <Field label="Ignorar anúncios com" hint="Separe por vírgula.">
                  <input className={inputClass} placeholder="usado, 7700x, defeito, cooler" value={values.mustExclude} onChange={set('mustExclude')} />
                </Field>
              </div>
            </>
          )}

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
            <Field label="Preço-alvo (R$)" error={errors.targetPrice}>
              <input className={`${inputClass} font-mono`} inputMode="decimal" placeholder="1.999,90" value={values.targetPrice} onChange={set('targetPrice')} aria-invalid={!!errors.targetPrice} />
            </Field>
            <Field label="Queda vs. média 7 dias (%)" error={errors.dropPercent}>
              <input className={`${inputClass} font-mono`} inputMode="numeric" placeholder="8" value={values.dropPercent} onChange={set('dropPercent')} aria-invalid={!!errors.dropPercent} />
            </Field>
          </div>

          {result && <TestResult result={result} category={values.category} />}
          {failure && <ErrorBox error={failure} />}

          <div className="flex flex-wrap justify-end gap-2.5">
            <Button onClick={test} loading={run.isPending} disabled={busy}>Testar leitura</Button>
            <Button type="submit" variant="primary" loading={create.isPending || update.isPending} disabled={busy}>Salvar e monitorar</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

function TestResult({ result: r, category }: { result: CheckResult; category: WatchFormValues['category'] }) {
  if (r.error) return <Notice tone="danger" title="Leitura de teste falhou"><span className="font-mono text-[13px]">{r.error}</span></Notice>
  if (!r.best) return <Notice tone="danger" title="Leitura de teste">Nenhuma oferta em estoque encontrada. Confira o link ou os filtros.</Notice>
  const b = r.best
  return (
    <Notice title="Leitura de teste">
      <span className="flex flex-wrap items-center gap-4">
        <ProductImage src={b.imageUrl} alt={b.title} category={category} size={72} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-semibold">{b.title}</span>
          <span className="text-soft">
            {r.offers} oferta(s) lida(s) · melhor: <b className="font-mono">{brl(b.price)}</b> na {b.store}
            {b.coupon && b.finalPrice < b.price ? <> · com cupom {b.coupon.code ?? '(via link)'}: <b className="font-mono">{brl(b.finalPrice)}</b></> : null}
          </span>
          {!b.imageUrl && <span className="text-xs text-faint">A loja não informou foto para este produto.</span>}
        </span>
      </span>
    </Notice>
  )
}
