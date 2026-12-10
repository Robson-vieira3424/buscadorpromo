import { Link } from 'react-router'
import { PageHeader } from '../components/ui'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Página não encontrada" subtitle="Esse endereço não existe no painel." />
      <Link to="/">Voltar para os itens monitorados</Link>
    </>
  )
}
