import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { Layout } from './components/Layout'
import './index.css'
import { AlertasPage } from './pages/Alertas'
import { CuponsPage } from './pages/Cupons'
import { DetalhePage } from './pages/Detalhe'
import { NotFoundPage } from './pages/NotFound'
import { NovoItemPage } from './pages/NovoItem'
import { PainelPage } from './pages/Painel'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: true, staleTime: 15_000 } },
})

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <PainelPage /> },
      { path: 'itens/:id', element: <DetalhePage /> },
      { path: 'novo', element: <NovoItemPage /> },
      { path: 'alertas', element: <AlertasPage /> },
      { path: 'cupons', element: <CuponsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
