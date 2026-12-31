import '@homielab/vietnam-ui-sans/index.css'
import '@homielab/vietnam-ui-serif/display.css'
import './index.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
