// main.jsx — the starting point. It puts our <App> onto the web page.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter lets us have different pages, like /person/123 */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
