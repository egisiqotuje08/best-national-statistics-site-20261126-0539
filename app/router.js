// app/router.js — hash routing. One job: turn the URL after '#' into a view, and mark the current
// section in the navigation. The dashboard, index and indicator pages ship in the first load; the
// province, compare and method pages are fetched on demand, so the first paint stays small.

import { homeView, indicatorsView, indicatorView } from './views.js';

// Split the hash into a path and a query string, ignoring anything after '?'.
export function parseHash(hash) {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const [path, query = ''] = raw.split('?');
  return { path: path || '/', params: new URLSearchParams(query) };
}

function notFoundView(path) {
  return {
    title: 'Not found — Sagara',
    html: `<section class="page-head"><p class="eyebrow">404</p><h1>That page is not here</h1><p class="lede">The address “${path}” is not a page in this site.</p><p style="margin-top:14px"><a class="btn" href="#/">Back to the dashboard</a></p></section>`,
    mount() {},
  };
}

// Routes are matched in order; the first match wins. A route may ship with the page (load resolves
// immediately) or be fetched on first use with a literal dynamic import().
const ROUTES = [
  { pattern: /^\/?$/, nav: 'home', load: () => Promise.resolve({ view: homeView() }) },
  { pattern: /^\/indicators\/?$/, nav: 'indicators', load: () => Promise.resolve({ view: indicatorsView() }) },
  { pattern: /^\/indicator\/([a-z0-9-]+)\/?$/, nav: 'indicators', load: (m) => Promise.resolve({ view: indicatorView(m[1]) }) },
  {
    pattern: /^\/provinces\/?$/,
    nav: 'provinces',
    load: () => import('./views-provinces.js').then((mod) => ({ view: mod.provincesView() })),
  },
  {
    pattern: /^\/province\/([a-z0-9-]+)\/?$/,
    nav: 'provinces',
    load: (m) => import('./views-provinces.js').then((mod) => ({ view: mod.provinceView(m[1]) })),
  },
  {
    pattern: /^\/compare\/?$/,
    nav: 'compare',
    load: (m, params) => import('./views-compare.js').then((mod) => ({ view: mod.compareView(params) })),
  },
  {
    pattern: /^\/(method|about)\/?$/,
    nav: 'method',
    load: () => import('./views-method.js').then((mod) => ({ view: mod.methodView() })),
  },
];

// Find a route for a path without loading its module.
export function matchRoute(path) {
  for (const route of ROUTES) {
    const match = path.match(route.pattern);
    if (match) return { route, match };
  }
  return null;
}

// Mark the current section in the top navigation.
export function markNav(nav) {
  document.querySelectorAll('.nav a').forEach((link) => {
    if (link.getAttribute('data-nav') === nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

export { notFoundView };
