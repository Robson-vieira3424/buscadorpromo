import { describe, expect, it } from 'vitest'
import { brl, moneyInputValue, parseMoneyInput, relativeTime, splitList, toNumber } from './format'

describe('format', () => {
  it('lê Decimal do Prisma que chega como string', () => {
    expect(toNumber('3300.00')).toBe(3300)
    expect(toNumber(null)).toBeNull()
    expect(toNumber('abc')).toBeNull()
  })
  it('formata reais', () => {
    expect(brl(3499.9)).toBe('R$ 3.499,90')
    expect(brl('399.90')).toBe('R$ 399,90')
    expect(brl(null)).toBe('—')
  })
  it('entende o que a pessoa digita', () => {
    expect(parseMoneyInput('1.999,90')).toBe(1999.9)
    expect(parseMoneyInput('R$ 2.000')).toBe(2000)
    expect(parseMoneyInput('1999.9')).toBe(1999.9)
    expect(parseMoneyInput('0')).toBeNull()
    expect(parseMoneyInput('')).toBeNull()
    expect(moneyInputValue('3300.00')).toBe('3300,00')
  })
  it('tempo relativo', () => {
    const now = new Date('2026-12-10T12:00:00Z')
    expect(relativeTime('2026-12-10T11:48:00Z', now)).toBe('há 12 min')
    expect(relativeTime('2026-12-10T09:00:00Z', now)).toBe('há 3 h')
    expect(relativeTime(null, now)).toBe('nunca')
  })
  it('lista separada por vírgula', () => {
    expect(splitList(' usado, 7700x ,, defeito ')).toEqual(['usado', '7700x', 'defeito'])
  })
})
