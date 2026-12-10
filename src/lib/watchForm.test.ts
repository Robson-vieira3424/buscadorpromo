import { describe, expect, it } from 'vitest'
import { emptyWatchForm, validateWatchForm } from './watchForm'

describe('validateWatchForm', () => {
  it('exige link válido para página de produto', () => {
    const { errors, input } = validateWatchForm({ ...emptyWatchForm, name: 'RX', url: 'kabum', targetPrice: '3300' })
    expect(input).toBeUndefined()
    expect(errors.url).toBeDefined()
  })
  it('exige alvo ou queda, senão nunca avisa', () => {
    const { errors } = validateWatchForm({ ...emptyWatchForm, name: 'RX', url: 'https://www.kabum.com.br/produto/1' })
    expect(errors.targetPrice).toMatch(/alvo/)
  })
  it('monta o DTO de busca com filtros', () => {
    const { input } = validateWatchForm({ ...emptyWatchForm, type: 'SEARCH', category: 'CPU', name: 'Ryzen 7 7700', query: 'ryzen 7 7700', mustExclude: 'usado, 7700x', targetPrice: '1.300,00', dropPercent: '10' })
    expect(input).toEqual({ name: 'Ryzen 7 7700', category: 'CPU', type: 'SEARCH', query: 'ryzen 7 7700', mustInclude: [], mustExclude: ['usado', '7700x'], targetPrice: 1300, dropPercent: 10 })
  })
  it('limpa o alvo com null quando o campo fica vazio', () => {
    const { input } = validateWatchForm({ ...emptyWatchForm, name: 'SSD', url: 'https://pichau.com.br/x', dropPercent: '8' })
    expect(input?.targetPrice).toBeNull()
    expect(input?.dropPercent).toBe(8)
  })
  it('recusa queda fora de 1–90', () => {
    expect(validateWatchForm({ ...emptyWatchForm, name: 'x', url: 'https://a.com', dropPercent: '95' }).errors.dropPercent).toBeDefined()
  })
})
