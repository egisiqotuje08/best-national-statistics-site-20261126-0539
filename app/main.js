// app/main.js — boot. One job: paint the shell, load the renderer for the current hash, mount it,
// and keep the header and footer in place while the main region changes. No framework.

import { parseHash, matchRoute, notFoundView, markNav } from './router.js';
import { brandMark } from './charts.js';

const shell = document.getElementById('app');

function layout() {
  shell.innerHTML = `
    <header class="site-head">
      <div class="wrap head-row">
        <a class="brand" href="#/" aria-label="Sagara home">
          ${brandMark()}
          <span><span class="brand-name"><b>Sagara</b></span><span class="brand-sub">Indonesia in figures</span></span>
        </a>
        <nav class="nav" aria-label="Main navigation">
          <a href="#/" data-nav="home">Dashboard</a>
          <a href="#/indicators" data-nav="indicators">Indicators</a>
          <a href="#/provinces" data-nav="provinces">Provinces</a>
          <a href="#/compare" data-nav="compare">Compare</a>
          <a href="#/method" data-nav="method">Method</a>
        </nav>
      </div>
    </header>
    <main id="view" class="wrap" tabindex="-1"></main>
    <footer class="site-foot">
      <div class="wrap foot-row">
        <span>Sagara — an independent Indonesia statistics desk. Figures belong to their publishers and are cited on every page.</span>
        <span><a href="#/method">Method &amp; sources</a> · <a href="#/indicators">All indicators</a></span>
      </div>
    </footer>`;
}

// Each navigation gets a token: if the user moves on before a lazy module arrives, the older load
// cannot paint over the newer page. This keeps rapid hash changes deterministic.
let navigation = 0;

async function render() {
  const token = ++navigation;
  const target = document.getElementById('view');
  const { path, params } = parseHash(location.hash || '#/');
  const found = matchRoute(path);

  let result;
  try {
    result = found
      ? await found.route.load(found.match, params)
      : { view: notFoundView(path), nav: '' };
  } catch (error) {
    result = { view: notFoundView(path), nav: '' };
    console.error('view failed to load', error);
  }
  if (token !== navigation) return;

  document.title = result.view.title;
  target.innerHTML = result.view.html;
  markNav(found ? found.route.nav : '');
  if (typeof result.view.mount === 'function') result.view.mount(target);
  window.scrollTo(0, 0);
}

layout();
render();
window.addEventListener('hashchange', render);
