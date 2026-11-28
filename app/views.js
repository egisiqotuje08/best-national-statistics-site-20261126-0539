// app/views.js — the everyday pages: dashboard, indicator index and indicator detail. Each renderer
// returns { html, mount } so the router can paint markup first and then attach SVG charts/controls.

import { INDICATORS, CATEGORIES, findIndicator } from './data/indicators.js';
import { SERIES, latest, windowed } from './data/series.js';
import { PROVINCES, provinceTotals } from './data/provinces.js';
import { lineChart, barChart, sparkline, formatValue } from './charts.js';

const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const int = (value) => Math.round(value).toLocaleString('en-US');

function compact(value, unit = '') {
  return formatValue(value, unit);
}

// Headline formatting: a page's main number should read the way a person would say it, so trillion
// and billion values get a full-word unit instead of the compact 'tn'/'bn' used inside charts.
function headline(value, unit) {
  const abs = Math.abs(value);
  if (abs >= 1e12) return { n: (value / 1e12).toFixed(2), u: 'trillion ' + unit };
  if (abs >= 1e9) return { n: (value / 1e9).toFixed(1), u: 'billion ' + unit };
  if (abs >= 1e6) return { n: (value / 1e6).toFixed(1), u: 'million ' + unit };
  return { n: formatValue(value, ''), u: unit };
}

// Difference against the previous observation, phrased so a reader knows what changed and by how much.
function deltaOf(seriesId) {
  const series = SERIES[seriesId];
  if (!series || series.points.length < 2) return null;
  const [y1, v1] = series.points[series.points.length - 1];
  const [y0, v0] = series.points[series.points.length - 2];
  const diff = v1 - v0;
  const pct = v0 === 0 ? null : (diff / Math.abs(v0)) * 100;
  const dir = Math.abs(pct ?? diff) < 0.05 ? 'flat' : diff > 0 ? 'up' : 'down';
  return { y0, y1, v0, v1, diff, pct, dir };
}

function deltaText(seriesId, unit = '') {
  const d = deltaOf(seriesId);
  if (!d) return '';
  const arrow = d.dir === 'up' ? '▲' : d.dir === 'down' ? '▼' : '■';
  const abs = Math.abs(d.diff);
  const shown = abs >= 1000 ? compact(abs, unit) : Math.abs(d.diff).toFixed(abs < 10 ? 2 : 1) + (unit ? ' ' + unit : '');
  return `<span class="delta ${d.dir}" title="Change from ${d.y0} to ${d.y1}">${arrow} ${shown}</span>`;
}

function sourceLine(indicator) {
  return `${esc(indicator.source)} · ${esc(indicator.sourceYear)}`;
}

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------
export function homeView() {
  const featured = INDICATORS.filter((i) => i.headline);
  const totals = provinceTotals();
  const top = [...PROVINCES].sort((a, b) => b.pdrb - a.pdrb).slice(0, 10);

  const cards = featured.map((ind) => {
    const last = latest(ind.series);
    const series = SERIES[ind.series];
    const big = headline(last.value, ind.unitShort || '');
    return `
      <a class="metric" href="#/indicator/${ind.id}">
        <span class="metric-label">${esc(ind.title)}</span>
        <span class="metric-value">${big.n}${big.u ? `<span class="u">${esc(big.u)}</span>` : ''}</span>
        <span class="metric-spark" data-spark="${ind.series}"></span>
        <span class="metric-foot"><span>${deltaText(ind.series)}</span><span>${esc(series.source)} ${last.year}</span></span>
      </a>`;
  }).join('');

  const latestRows = ['population', 'gdp', 'gdp-per-capita', 'inflation', 'unemployment', 'poverty', 'life-expectancy', 'urbanisation']
    .map((id) => findIndicator(id))
    .map((ind) => {
      const last = latest(ind.series);
      const first = SERIES[ind.series].points[0];
      return `<tr>
        <td><a href="#/indicator/${ind.id}">${esc(ind.title)}</a></td>
        <td class="num">${compact(last.value, '')} ${esc(ind.unitShort || '')}</td>
        <td class="num">${last.year}</td>
        <td class="num">${compact(first[1], '')}</td>
        <td class="num">${first[0]}</td>
        <td>${esc(SERIES[ind.series].source)}</td>
      </tr>`;
    }).join('');

  return {
    title: 'Sagara — Indonesia in figures',
    html: `
      <section class="page-head">
        <p class="eyebrow">Indonesia · 34 provinces · series from 1960</p>
        <h1>Every figure here has a source and a year.</h1>
        <p class="lede">Sagara is a compact statistics desk for Indonesia: population, output, prices, work, health and the archipelago's provinces. Figures are frozen from the World Bank's World Development Indicators and BPS census and regional accounts, and each one is shown with the year it describes. Nothing on this page is estimated by us.</p>
      </section>

      <div class="metric-grid">${cards}</div>

      <section class="section">
        <div class="section-head">
          <h2>The shape of the country</h2>
          <a class="more" href="#/indicator/age-15-64">Age structure →</a>
        </div>
        <div class="card">
          <div class="legend">
            <span><i class="swatch" style="background:#0d5f57"></i>Aged 15–64</span>
            <span><i class="swatch" style="background:#b84226"></i>Aged 0–14</span>
            <span><i class="swatch" style="background:#a8762a"></i>Aged 65+</span>
          </div>
          <div class="chart" id="home-age"></div>
          <p class="chart-cap"><span>Share of total population, %, 1960–2024</span><span>Source: World Bank WDI · 2024</span></p>
        </div>
        <p class="lede" style="margin-top:12px">Indonesia's working-age share climbed for four decades and has now flattened near 68%. The child share keeps falling while the 65+ share rises: the dividend is being spent, not banked.</p>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>Output is concentrated on Java</h2>
          <a class="more" href="#/provinces">All 34 provinces →</a>
        </div>
        <div class="card">
          <div class="chart" id="home-provinces"></div>
          <p class="chart-cap"><span>Gross regional product, 2024, trillion rupiah — top 10 provinces</span><span>Source: BPS regional accounts · 2024</span></p>
        </div>
        <p class="lede" style="margin-top:12px">The ten provinces above produce ${((top.reduce((s, p) => s + p.pdrb, 0) / totals.pdrb) * 100).toFixed(0)}% of Indonesia's ${int(totals.pdrb)} trillion rupiah of regional output. DKI Jakarta alone, on 3.7% of the population, accounts for ${((PROVINCES.find((p) => p.id === 'jakarta').pdrb / totals.pdrb) * 100).toFixed(0)}%.</p>
      </section>

      <section class="section">
        <div class="section-head">
          <h2>Latest observations</h2>
          <a class="more" href="#/indicators">All ${INDICATORS.length} indicators →</a>
        </div>
        <div class="table-scroll">
          <table>
            <caption>Latest value, and the first year this file holds, for eight headline indicators.</caption>
            <thead><tr><th>Indicator</th><th class="num">Latest</th><th class="num">Year</th><th class="num">First in file</th><th class="num">From</th><th>Source</th></tr></thead>
            <tbody>${latestRows}</tbody>
          </table>
        </div>
      </section>

      <section class="section">
        <div class="card" style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;justify-content:space-between">
          <div style="max-width:56ch">
            <h3 style="margin-bottom:4px">Looking for one number?</h3>
            <p style="font-size:0.9rem;color:var(--ink-2)">Search the indicator index by name or topic, or put two provinces side by side in the compare view.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn" href="#/indicators">Browse indicators</a>
            <a class="btn ghost" href="#/compare">Compare</a>
          </div>
        </div>
      </section>`,
    mount(root) {
      root.querySelectorAll('[data-spark]').forEach((node) => {
        const series = SERIES[node.getAttribute('data-spark')];
        if (series) sparkline(node, series.points.slice(-16), '#0d5f57');
      });
      const age = root.querySelector('#home-age');
      if (age) {
        lineChart(age, [
          { label: 'Aged 15–64', color: '#0d5f57', points: SERIES['SP.POP.1564.TO.ZS'].points },
          { label: 'Aged 0–14', color: '#b84226', points: SERIES['SP.POP.0014.TO.ZS'].points },
          { label: 'Aged 65+', color: '#a8762a', points: SERIES['SP.POP.65UP.TO.ZS'].points },
        ], { unit: '%', height: 300, aria: 'Share of population by age group' });
      }
      const prov = root.querySelector('#home-provinces');
      if (prov) {
        barChart(prov, top.map((p) => [p.name, p.pdrb, `${p.island}`]), { unit: 'tn Rp', left: 148, aria: 'Top ten provinces by output' });
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Indicator index
// ---------------------------------------------------------------------------
export function indicatorsView() {
  const items = INDICATORS.map((ind) => {
    const last = latest(ind.series);
    const big = headline(last.value, ind.unitShort || '');
    const d = deltaOf(ind.series);
    const arrow = d ? (d.dir === 'up' ? '▲' : d.dir === 'down' ? '▼' : '■') : '';
    const deltaLabel = d ? `${arrow} ${Math.abs(d.pct).toFixed(1)}% vs ${d.y0}` : '';
    return `<a class="ind-item" href="#/indicator/${ind.id}" data-name="${esc((ind.title + ' ' + ind.category + ' ' + ind.definition + ' ' + ind.series).toLowerCase())}" data-cat="${esc(ind.category)}">
      <span class="t">${esc(ind.title)}</span>
      <span class="v">${big.n}${big.u ? `<span class="vu">${esc(big.u)}</span>` : ''}</span>
      <span class="ind-spark" data-spark="${ind.series}"></span>
      <span class="m"><span class="pill">${esc(ind.category)}</span><span class="delta ${d ? d.dir : ''}">${deltaLabel}</span><span>${last.year}</span></span>
    </a>`;
  }).join('');

  const catOptions = CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

  return {
    title: 'Indicators — Sagara',
    html: `
      <section class="page-head">
        <p class="eyebrow">${INDICATORS.length} indicators · 9 topics</p>
        <h1>Indicator index</h1>
        <p class="lede">Each entry opens a page with the full series, a chart, the observation table and a note on what the number means. The value shown is the latest observation in the file, with its year.</p>
      </section>

      <div class="controls">
        <div class="field" style="flex:1 1 240px">
          <label for="ind-q">Search</label>
          <input id="ind-q" type="search" placeholder="population, poverty, energy…" autocomplete="off">
        </div>
        <div class="field">
          <label for="ind-cat">Topic</label>
          <select id="ind-cat"><option value="">All topics</option>${catOptions}</select>
        </div>
        <div class="field">
          <label>&nbsp;</label>
          <span id="ind-count" style="font-size:0.85rem;color:var(--muted);padding-bottom:11px">${INDICATORS.length} shown</span>
        </div>
      </div>

      <div class="ind-list" id="ind-list">${items}</div>
      <p id="ind-empty" style="display:none;color:var(--muted);padding:18px 0">No indicator matches that search. Clear the box to see all ${INDICATORS.length}.</p>`,
    mount(root) {
      const query = root.querySelector('#ind-q');
      const cat = root.querySelector('#ind-cat');
      const count = root.querySelector('#ind-count');
      const empty = root.querySelector('#ind-empty');
      const apply = () => {
        const q = query.value.trim().toLowerCase();
        const c = cat.value;
        let shown = 0;
        root.querySelectorAll('.ind-item').forEach((node) => {
          const hit = (!q || node.getAttribute('data-name').includes(q)) && (!c || node.getAttribute('data-cat') === c);
          node.style.display = hit ? '' : 'none';
          if (hit) shown++;
        });
        count.textContent = `${shown} shown`;
        empty.style.display = shown ? 'none' : '';
      };
      query.addEventListener('input', apply);
      cat.addEventListener('change', apply);

      // Sparklines are drawn once, after the list is in the DOM, so every card shows its own trend.
      root.querySelectorAll('[data-spark]').forEach((node) => {
        const series = SERIES[node.getAttribute('data-spark')];
        if (series) sparkline(node, series.points.slice(-18), '#0d5f57');
      });
    },
  };
}

// ---------------------------------------------------------------------------
// Indicator detail
// ---------------------------------------------------------------------------
export function indicatorView(id) {
  const ind = findIndicator(id);
  if (!ind) return notFoundView(`No indicator called “${id}”.`);

  const series = SERIES[ind.series];
  const last = latest(ind.series);
  const first = series.points[0];
  const big = headline(last.value, ind.unitShort || '');
  const values = series.points.map((p) => p[1]);
  const peak = series.points.reduce((a, b) => (b[1] > a[1] ? b : a));
  const trough = series.points.reduce((a, b) => (b[1] < a[1] ? b : a));
  const change = last.value - first[1];
  const changePct = first[1] === 0 ? null : (change / Math.abs(first[1])) * 100;

  const index = INDICATORS.findIndex((i) => i.id === ind.id);
  const prev = INDICATORS[(index - 1 + INDICATORS.length) % INDICATORS.length];
  const next = INDICATORS[(index + 1) % INDICATORS.length];

  const rows = [...series.points].reverse().map(([year, value], i) => {
    const previous = i + 1 < series.points.length ? series.points[series.points.length - 2 - i][1] : null;
    const change = previous ? value - previous : null;
    const shown = change == null
      ? '—'
      : (change >= 0 ? '+' : '−') + Math.abs(change).toLocaleString('en-US', { maximumFractionDigits: Math.abs(change) > 100 ? 0 : 3 });
    return `<tr data-year="${year}" data-value="${value}"${i === 0 ? ' class="hl"' : ''}>
      <td class="num">${year}</td>
      <td class="num">${value.toLocaleString('en-US', { maximumFractionDigits: 3 })}</td>
      <td class="num">${shown}</td>
    </tr>`;
  }).join('');

  return {
    title: `${ind.title} — Sagara`,
    html: `
      <nav aria-label="Breadcrumb" style="font-size:0.8rem;color:var(--muted);margin-bottom:10px">
        <a href="#/">Home</a> / <a href="#/indicators">Indicators</a> / ${esc(ind.title)}
      </nav>

      <section class="detail-head">
        <div>
          <p class="eyebrow">${esc(ind.category)} · ${esc(series.label)}</p>
          <h1>${esc(ind.title)}</h1>
          <div class="detail-value" style="margin-top:10px">${big.n}${big.u ? `<span class="u"> ${esc(big.u)}</span>` : ''}</div>
          <p class="detail-meta">${esc(ind.unit)} · latest observation <strong>${last.year}</strong> · ${esc(series.source)}</p>
        </div>
        <div class="card card-tight" style="min-width:min(300px,100%)">
          <ul class="factlist">
            <li><span class="k">First in file</span><span class="v">${compact(first[1], '')} (${first[0]})</span></li>
            <li><span class="k">Change since ${first[0]}</span><span class="v">${change >= 0 ? '+' : '−'}${compact(Math.abs(change), '')}${changePct != null ? ` · ${changePct >= 0 ? '+' : '−'}${Math.abs(changePct).toFixed(1)}%` : ''}</span></li>
            <li><span class="k">Highest</span><span class="v">${compact(peak[1], '')} (${peak[0]})</span></li>
            <li><span class="k">Lowest</span><span class="v">${compact(trough[1], '')} (${trough[0]})</span></li>
            <li><span class="k">Observations</span><span class="v">${values.length}</span></li>
          </ul>
        </div>
      </section>

      <div class="detail-grid">
        <div>
          <div class="card">
            <div class="section-head" style="margin-bottom:8px">
              <h2 style="font-size:1.05rem">${esc(series.label)}</h2>
              <div class="seg" id="range" role="group" aria-label="Year range">
                <button data-from="0" aria-pressed="true">All years</button>
                <button data-from="2000" aria-pressed="false">2000+</button>
                <button data-from="2015" aria-pressed="false">2015+</button>
              </div>
            </div>
            <div class="chart" id="ind-chart"></div>
            <p class="chart-cap"><span id="chart-range">${first[0]}–${last.year}</span><span>Source: ${esc(series.source)} · ${last.year}</span></p>
          </div>

          <div class="reading" style="margin-top:16px">
            <h3>What this means</h3>
            <p>${esc(ind.reading)}</p>
          </div>

          <div class="section">
            <div class="section-head">
              <h2 style="font-size:1.05rem">Observations</h2>
              <span style="font-size:0.75rem;color:var(--muted)">Click a column header to sort</span>
            </div>
            <div class="table-scroll">
              <table id="obs-table">
                <caption>${esc(series.label)} · ${esc(ind.unit)} · source ${esc(series.source)}, retrieved 2026.</caption>
                <thead><tr>
                  <th class="num"><button data-sort="year">Year <span class="sort-mark">▼</span></button></th>
                  <th class="num"><button data-sort="value">Value <span class="sort-mark"></span></button></th>
                  <th class="num">Change on previous year</th>
                </tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>
        </div>

        <aside>
          <div class="card">
            <h3 style="margin-bottom:8px">Definition</h3>
            <p style="font-size:0.9rem;color:var(--ink-2)">${esc(ind.definition)}</p>
            <hr class="rule" style="margin:14px 0">
            <h3 style="margin-bottom:6px">Source and year</h3>
            <p style="font-size:0.85rem;color:var(--ink-2)">${esc(series.source)}, indicator <code>${esc(ind.series)}</code>. Latest observation ${last.year}; earliest in this file ${first[0]}.</p>
            <p style="font-size:0.78rem;color:var(--muted);margin-top:8px">Values are shown as published, rounded for display only. See <a href="#/method">method</a> for how series were selected.</p>
          </div>
          <div class="card" style="margin-top:14px">
            <h3 style="margin-bottom:6px">Related</h3>
            <ul style="margin:0;padding-left:1.1em;font-size:0.88rem;line-height:1.7">
              ${INDICATORS.filter((i) => i.category === ind.category && i.id !== ind.id).slice(0, 5).map((i) => `<li><a href="#/indicator/${i.id}">${esc(i.title)}</a></li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>

      <div class="pager">
        <a href="#/indicator/${prev.id}"><span class="k">Previous</span>${esc(prev.title)}</a>
        <a href="#/indicator/${next.id}" style="text-align:right"><span class="k">Next</span>${esc(next.title)}</a>
      </div>`,
    mount(root) {
      const chart = root.querySelector('#ind-chart');
      const rangeLabel = root.querySelector('#chart-range');
      const draw = (from) => {
        const points = from ? windowed(ind.series, Number(from)) : series.points;
        lineChart(chart, [{ label: ind.title, color: '#0d5f57', points }], {
          unit: ind.unitShort || '', height: 320, aria: series.label,
          zeroBased: !(ind.id === 'life-expectancy' || ind.id === 'life-expectancy-female' || ind.id === 'life-expectancy-male' || ind.id === 'literacy'),
        });
        rangeLabel.textContent = `${points[0][0]}–${points[points.length - 1][0]}`;
      };
      draw(0);
      root.querySelectorAll('#range button').forEach((button) => {
        button.addEventListener('click', () => {
          root.querySelectorAll('#range button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
          draw(button.getAttribute('data-from'));
        });
      });

      const table = root.querySelector('#obs-table');
      let dir = -1;
      table.querySelectorAll('th button').forEach((button) => {
        button.addEventListener('click', () => {
          const key = button.getAttribute('data-sort');
          dir = -dir;
          const body = table.querySelector('tbody');
          const rows = [...body.querySelectorAll('tr')];
          rows.sort((a, b) => dir * (Number(a.getAttribute('data-' + key)) - Number(b.getAttribute('data-' + key))));
          rows.forEach((r) => body.appendChild(r));
          table.querySelectorAll('.sort-mark').forEach((m) => (m.textContent = ''));
          button.querySelector('.sort-mark').textContent = dir > 0 ? '▲' : '▼';
        });
      });
    },
  };
}
