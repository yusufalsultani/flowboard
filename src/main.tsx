import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import App from '@/App'
import { AuthProvider } from '@/hooks/useAuth'
import '@/index.css'

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <AuthProvider>
      <App />
      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={4000}
        toastOptions={{ style: { fontFamily: 'inherit' } }}
      />
    </AuthProvider>
  </StrictMode>,
)
