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
  // First visit in a tab: show the full preloader animation (~1.4s from navigation
  // start). Later full reloads in the same tab: brief (~0.6s). Never adds delay to a
  // load that is already slower than that. performance.now() = ms since navigation.
  let seen = false
  try { seen = sessionStorage.getItem('ag-seen') === '1'; sessionStorage.setItem('ag-seen', '1') } catch { /* private mode */ }
  const wait = Math.max(0, (seen ? 600 : 1400) - performance.now())
  setTimeout(() => {
    el.classList.add('ag-done')
    document.documentElement.classList.remove('ag-loading')
    setTimeout(() => el.remove(), 700)
  }, wait)
}
requestAnimationFrame(() => requestAnimationFrame(hidePreloader))
