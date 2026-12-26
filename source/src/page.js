import { dives, sites, journal, courses, slug } from './data.js'
export const parts = {
  experiences: dives,
  destinations: sites,
  journal,
  courses,
}
export const routes = [
  '',
  'about',
  'marine-life',
  'instructors',
  'packages',
  'safety',
  'gallery',
  'faq',
  'booking',
  'booking/confirmation',
  'contact',
  'privacy',
  'terms',
  'cancellation',
  'accessibility',
  'admin',
  'map',
  'reviews',
  ...Object.keys(parts),
  ...Object.entries(parts).flatMap(([k, list]) =>
    list.map((r) => k + '/' + slug(r[0])),
  ),
]
export function page(url) {
  const p = url.pathname.slice(1).replace(/\/$/, ''),
    valid = routes.includes(p)
  if (p === 'robots.txt')
    return new Response(
      'User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ' +
        url.origin +
        '/sitemap.xml',
    )
  if (p === 'sitemap.xml')
    return new Response(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        routes
          .filter((s) => !['admin', 'booking/confirmation'].includes(s))
          .map((s) => '<url><loc>' + url.origin + '/' + s + '</loc></url>')
          .join('') +
        '</urlset>',
      { headers: { 'Content-Type': 'application/xml' } },
    )
  let title =
    (valid && p
      ? p
          .split('/')
          .pop()
          .replaceAll('-', ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase()) + ' | '
      : '') +
    'Deep Dive Australia' +
    (!p ? ' — Explore the Depths' : '')
  return new Response(
    '<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#050E1D"><title>' +
      title +
      '</title><meta name="description" content="' +
      title +
      ' · Discover Australian coral reefs, browse courses and plan an underwater adventure."><link rel="canonical" href="' +
      url.origin +
      (valid ? '/' + p : '/') +
      '"><meta property="og:title" content="' +
      title +
      '"><meta property="og:image" content="' +
      url.origin +
      '/reef.webp"><link rel="icon" href="/wave.svg"><link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/main.css"></head><body><div id="root"></div><script type="module" src="/main.js"></script></body></html>',
    {
      status: valid ? 200 : 404,
      headers: { 'content-type': 'text/html;charset=UTF-8' },
    },
  )
}
