import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './base.css'
import './qstored-switcher.css'
import './qstored-frame.css'
// shadcn/ui's design system, from no5tyle/qstored-shared (its theme, then its components): after the shared styles, before the app's own
import './shadcn-theme.css'
import './shadcn.css'
import './qs-loading.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
