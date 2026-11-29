import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

const container = document.getElementById('root')
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// Pages are prerendered at build time, so hydrate when HTML is present.
if (container.hasChildNodes()) {
  ReactDOM.hydrateRoot(container, app)
} else {
  ReactDOM.createRoot(container).render(app)
}

// Fade out the preloader once the app is interactive.
const hidePreloader = () => {
  const el = document.getElementById('ag-preloader')
  if (!el) return
  // performance.now() = ms since navigation start; keep the loader up ≥450ms total
  // so it never flashes, but never delay an already-slow load.
  const wait = Math.max(0, 450 - performance.now())
  setTimeout(() => {
    el.classList.add('ag-done')
    document.documentElement.classList.remove('ag-loading')
    setTimeout(() => el.remove(), 700)
  }, wait)
}
requestAnimationFrame(() => requestAnimationFrame(hidePreloader))
