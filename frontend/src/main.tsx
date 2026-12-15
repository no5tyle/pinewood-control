import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './base.css'
import './qstored-switcher.css'
import './qstored-frame.css'
// shadcn/ui's design system, as in the Program Builder: after the shared styles, before the app's own
import './shadcn.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
