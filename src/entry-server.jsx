import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App.jsx'

export { getAllRoutes, getRouteMeta, renderHeadTags, NOT_FOUND_META, SITE, CALCULATORS, ARTICLES, calculatorPath } from './seo/site.js'

export const render = (url) => renderToString(
  <React.StrictMode>
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  </React.StrictMode>
)
