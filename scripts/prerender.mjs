// Build-time static generation.
// Renders every route to its own HTML file (with per-page <head>, JSON-LD and
// full content) so crawlers / AI answer engines get real HTML, refreshes never
// 404, and first paint does not wait for JavaScript.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const ssrEntry = fs.readdirSync(ssrDir).find((f) => /^entry-server\.(m?js)$/.test(f));
const {
  render, getAllRoutes, getRouteMeta, renderHeadTags, NOT_FOUND_META, SITE, CALCULATORS, ARTICLES, calculatorPath,
} = await import(pathToFileURL(path.join(ssrDir, ssrEntry)).href);

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// ---------- Content-Security-Policy (built from the real env so it never blocks the site) ----------
const originOf = (u) => { try { return u ? new URL(u).origin : null; } catch { return null; } };
const connect = new Set([
  "'self'",
  'https://ask-geo.onrender.com',
  'https://*.supabase.co',
  'https://vitals.vercel-insights.com',
]);
[process.env.VITE_BACKEND_URL, process.env.VITE_SUPABASE_URL].map(originOf).filter(Boolean).forEach((o) => connect.add(o));
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://static.wixstatic.com",
  "font-src 'self' data:",
  `connect-src ${[...connect].join(' ')}`,
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');
const cspTag = `<meta http-equiv="Content-Security-Policy" content="${csp}" />`;

const page = (head, html) => template
  .replace('<!--app-csp-->', cspTag)
  .replace('<!--app-head-->', head)
  .replace('<!--app-html-->', html);

const outFile = (route) => {
  if (route === '/') return path.join(dist, 'index.html');
  return path.join(dist, `${route.replace(/^\//, '')}.html`);
};

const routes = getAllRoutes();
let count = 0;
for (const route of routes) {
  const meta = getRouteMeta(route);
  if (meta.notFound) throw new Error(`Route resolves to 404: ${route}`);
  const html = render(route);
  const file = outFile(route);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(renderHeadTags(meta), html));
  count++;
}

// Real 404 page (served by Vercel with a 404 status for unknown URLs).
const notFoundUrl = '/__not-found__';
fs.writeFileSync(
  path.join(dist, '404.html'),
  page(renderHeadTags({ ...NOT_FOUND_META, url: `${SITE.url}/404` }), render(notFoundUrl)),
);

// ---------- sitemap.xml ----------
const today = new Date().toISOString().slice(0, 10);
const priority = (r) => (r === '/' ? '1.0' : r.startsWith('/calculators') ? '0.9' : r.startsWith('/insights/') ? '0.6' : ['/privacy-policy', '/terms-of-service', '/disclosure', '/regulatory-information'].includes(r) ? '0.3' : '0.8');
const lastmod = (r) => {
  const a = ARTICLES.find((x) => `/insights/${x.slug}` === r);
  return a ? a.isoDate : today;
};
const changefreq = (r) => (r === '/' || r === '/insights' ? 'weekly' : r.startsWith('/insights/') ? 'yearly' : ['/privacy-policy', '/terms-of-service', '/disclosure', '/regulatory-information'].includes(r) ? 'yearly' : 'monthly');
const images = {
  '/': [{ loc: `${SITE.url}/images/askgeo-logo.webp`, title: 'Ask Geo logo' }],
  '/about': [{ loc: `${SITE.url}/images/geo-thomas-1200.webp`, title: `${SITE.founder}, founder of Ask Geo` }],
};
const xmlEsc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Regenerated on every deploy from the same route list the site is built from,
// so new pages / calculators / articles appear automatically.
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${routes.map((r) => {
  const imgs = (images[r] || []).map((i) => `\n    <image:image><image:loc>${xmlEsc(i.loc)}</image:loc><image:title>${xmlEsc(i.title)}</image:title></image:image>`).join('');
  return `  <url>\n    <loc>${xmlEsc(SITE.url + (r === '/' ? '/' : r))}</loc>\n    <lastmod>${lastmod(r)}</lastmod>\n    <changefreq>${changefreq(r)}</changefreq>\n    <priority>${priority(r)}</priority>${imgs}\n  </url>`;
}).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

// ---------- robots.txt (search + AI answer engines explicitly welcome) ----------
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'Meta-ExternalAgent', 'cohere-ai', 'DuckAssistBot', 'YouBot'];
const robots = `# Ask Geo – ${SITE.url}
User-agent: *
Allow: /
Disallow: /api/

${aiBots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${SITE.url}/sitemap.xml
`;
fs.writeFileSync(path.join(dist, 'robots.txt'), robots);

// ---------- llms.txt (AI-engine friendly site summary, llmstxt.org format) ----------
const calcs = CALCULATORS.filter((c) => c.slug);
const llms = `# ${SITE.legalName}

> ${SITE.description}

Ask Geo is led by founder ${SITE.founder} and is based at ${SITE.address.streetAddress}, ${SITE.address.addressLocality} ${SITE.address.postalCode}, ${SITE.address.addressRegion}, India. Phone: ${SITE.phoneDisplay}. Email: ${SITE.email}.
All calculators are free, run in the browser, and produce illustrative projections only (not investment, tax or legal advice).

## Key pages
- [Home](${SITE.url}/): Overview of Ask Geo financial planning and wealth management
- [About](${SITE.url}/about): Philosophy, pillars and founder ${SITE.founder}
- [Services](${SITE.url}/services): Financial planning, wealth management and portfolio architecture
- [Financial Goal Audit](${SITE.url}/financial-goal-audit): Guided risk-profile and goal discovery audit
- [Contact](${SITE.url}/contact): Book a consultation in Akurdi, Pune

## Calculators
${calcs.map((c) => `- [${c.title.split(' – ')[0]}](${SITE.url}${calculatorPath(c)}): ${c.description}${c.formula ? ` Formula: ${c.formula}` : ''}`).join('\n')}

## Insights
${ARTICLES.map((a) => `- [${a.title}](${SITE.url}/insights/${a.slug}): ${a.category}, ${a.date}`).join('\n')}

## Policies
- [Privacy Policy](${SITE.url}/privacy-policy)
- [Terms of Service](${SITE.url}/terms-of-service)
- [Disclosure](${SITE.url}/disclosure)
- [Regulatory Information](${SITE.url}/regulatory-information)
`;
fs.writeFileSync(path.join(dist, 'llms.txt'), llms);

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`Prerendered ${count} routes + 404.html, sitemap.xml (${routes.length} URLs), robots.txt, llms.txt`);
