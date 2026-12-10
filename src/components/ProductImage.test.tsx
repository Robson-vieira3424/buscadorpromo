import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductImage } from './ProductImage'

describe('ProductImage', () => {
  it('mostra a foto da loja', () => {
    render(<ProductImage src="https://img.kabum.com.br/rx.jpg" alt="RX 9060 XT" category="GPU" />)
    const img = screen.getByRole('img', { name: 'RX 9060 XT' })
    expect(img).toHaveAttribute('referrerpolicy', 'no-referrer')
  })
  it('cai para o ícone da categoria se a loja bloquear a imagem', () => {
    render(<ProductImage src="https://img.kabum.com.br/rx.jpg" alt="RX 9060 XT" category="GPU" />)
    fireEvent.error(screen.getByRole('img', { name: 'RX 9060 XT' }))
    expect(screen.getByRole('img', { name: 'Sem foto: RX 9060 XT' })).toBeInTheDocument()
  })
  it('sem foto, usa o ícone direto', () => {
    render(<ProductImage src={null} alt="SSD" category="SSD" />)
    expect(screen.getByRole('img', { name: 'Sem foto: SSD' })).toBeInTheDocument()
  })
})
