import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { routes } from './App'
import './styles/global.less'
import { applySettings, readLocalSettings } from './features/settings/preferences'
import { installTouchEnterKey } from './lib/touchEnterKey'

// Prima del primo disegno, per non far "saltare" tema e caratteri (dopo l'accesso valgono quelli dell'account).
applySettings(readLocalSettings())
installTouchEnterKey()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: true, retry: 1 },
  },
})

// Router "dati": serve a useBlocker (conferma prima di lasciare modifiche non salvate)
const router = createBrowserRouter(routes)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
