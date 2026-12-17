import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// The entry file is never a Fast Refresh boundary, so a component without an export is fine here.
// eslint-disable-next-line react-refresh/only-export-components
const AdminPage = lazy(() => import('./admin/AdminPage.tsx'))

const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
