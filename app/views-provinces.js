// app/views-provinces.js — the provinces explorer and one province's page, loaded only when one of
// those routes is opened. Both read the frozen BPS figures in data/provinces.js.
import { PROVINCES, ISLANDS, PROVINCE_SOURCE, findProvince, provinceTotals, pdrbPerPerson } from './data/provinces.js';
import { barChart } from './charts.js';
import { esc, int } from './view-helpers.js';

export function provincesView() {
  const totals = provinceTotals();
  const byPdrb = [...PROVINCES].sort((a, b) => b.pdrb - a.pdrb);
  const javaShare = (PROVINCES.filter((p) => p.island === 'Java').reduce((s, p) => s + p.pdrb, 0) / totals.pdrb) * 100;

  const rows = byPdrb.map((p, i) => {
    const per = pdrbPerPerson(p);
    return `<tr data-name="${esc(p.name.toLowerCase())}" data-island="${esc(p.island)}" data-pop="${p.population}" data-pdrb="${p.pdrb}" data-per="${per.toFixed(1)}">
      <td>${i + 1}</td>
      <td><a href="#/province/${p.id}">${esc(p.name)}</a></td>
      <td>${esc(p.island)}</td>
      <td class="num">${int(p.population)}</td>
      <td class="num">${((p.population / totals.population) * 100).toFixed(1)}%</td>
      <td class="num">${int(p.pdrb)}</td>
      <td class="num">${per.toFixed(1)}</td>
    </tr>`;
  }).join('');

  const islandOptions = ISLANDS.map((i) => `<option value="${esc(i)}">${esc(i)}</option>`).join('');

  return {
    title: 'Provinces — Sagara',
    html: `
      <section class="page-head" style="margin-bottom:10px">
        <p class="eyebrow">34 provinces · census 2020 · output 2024</p>
        <h1 style="font-size:clamp(1.6rem,3.4vw,2.1rem)">Provinces explorer</h1>
        <p class="lede" style="margin-top:4px;font-size:0.95rem">Population is the 2020 census. Output is gross regional product in 2024; the 34 provincial figures add up to the published national total of ${int(totals.pdrb)} trillion rupiah.</p>
      </section>

      <div class="stat-strip">
        <div><span class="metric-label">Provinces</span><b>34</b><i>census 2020</i></div>
        <div><span class="metric-label">Population</span><b>${(totals.population / 1e6).toFixed(1)} M</b><i>BPS census</i></div>
        <div><span class="metric-label">Output</span><b>${int(totals.pdrb)} tn Rp</b><i>BPS, 2024</i></div>
        <div><span class="metric-label">Java's share</span><b>${javaShare.toFixed(0)}%</b><i>of output, 2024</i></div>
      </div>

      <div class="controls" style="margin-top:10px;padding:10px 12px">
        <div class="field" style="flex:1 1 200px">
          <label for="prov-q">Find a province</label>
          <input id="prov-q" type="search" placeholder="e.g. Papua, Bali, Jawa…" autocomplete="off">
        </div>
        <div class="field">
          <label for="prov-island">Island group</label>
          <select id="prov-island"><option value="">All groups</option>${islandOptions}</select>
        </div>
        <div class="field">
          <label for="prov-metric">Chart shows</label>
          <select id="prov-metric">
            <option value="pdrb">Output, 2024 (tn Rp)</option>
            <option value="pop">Population, 2020</option>
            <option value="per">Output per person (m Rp)</option>
          </select>
        </div>
      </div>

      <div class="card" style="padding:12px 14px 8px">
        <div class="chart" id="prov-chart"></div>
        <p class="chart-cap"><span id="prov-cap">Gross regional product, 2024, trillion rupiah — all provinces</span><span>Source: ${esc(PROVINCE_SOURCE.pdrb)} · 2024</span></p>
      </div>

      <div class="section" style="margin-top:14px">
        <div class="section-head" style="margin-bottom:8px">
          <h2 style="font-size:1.05rem">All provinces</h2>
          <span style="font-size:0.75rem;color:var(--muted)">Click a header to sort</span>
        </div>
        <div class="table-scroll">
          <table id="prov-table">
            <caption>Sorted by output. Population: ${esc(PROVINCE_SOURCE.population)}. Output: ${esc(PROVINCE_SOURCE.pdrb)}, ${PROVINCE_SOURCE.pdrbYear}.</caption>
            <thead><tr>
              <th>#</th>
              <th><button data-sort="name">Province</button></th>
              <th>Island group</th>
              <th class="num"><button data-sort="pop">Population <span class="sort-mark"></span></button></th>
              <th class="num">Share</th>
              <th class="num"><button data-sort="pdrb">Output <span class="sort-mark">▼</span></button></th>
              <th class="num"><button data-sort="per">Per person <span class="sort-mark"></span></button></th>
            </tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><td></td><td>Indonesia</td><td>34 provinces</td><td class="num">${int(totals.population)}</td><td class="num">100%</td><td class="num">${int(totals.pdrb)}</td><td class="num">${(pdrbPerPerson({ pdrb: totals.pdrb, population: totals.population })).toFixed(1)}</td></tr></tfoot>
          </table>
        </div>
        <p style="font-size:0.76rem;color:var(--muted);margin-top:8px">Per person divides 2024 output by the 2020 census count: it is a scale indicator for comparing provinces, not a precise income measure. Population figures are census counts, not later estimates.</p>
      </div>`,
    mount(root) {
      const chart = root.querySelector('#prov-chart');
      const cap = root.querySelector('#prov-cap');
      const query = root.querySelector('#prov-q');
      const island = root.querySelector('#prov-island');
      const metric = root.querySelector('#prov-metric');

      const visible = () => {
        const q = query.value.trim().toLowerCase();
        const isl = island.value;
        return PROVINCES.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!isl || p.island === isl));
      };

      const draw = () => {
        const list = visible();
        const m = metric.value;
        const read = (p) => (m === 'pop' ? p.population : m === 'per' ? pdrbPerPerson(p) : p.pdrb);
        const sorted = [...list].sort((a, b) => read(b) - read(a));
        // The chart stays readable by showing the top 15; the table below always holds all 34.
        const shown = sorted.slice(0, 9);
        const unit = m === 'pop' ? '' : m === 'per' ? 'm Rp' : 'tn Rp';
        barChart(chart, shown.map((p) => [p.name, read(p), p.island]), { unit, left: 150, rowHeight: 20, aria: 'Provinces by ' + m });
        const more = sorted.length > shown.length ? ` — top ${shown.length} of ${sorted.length}, all in the table below` : '';
        cap.textContent = (m === 'pop'
          ? 'Population, 2020 census'
          : m === 'per'
            ? 'Output per person, 2024 output over 2020 population, million rupiah'
            : 'Gross regional product, 2024, trillion rupiah') + more;
      };

      query.addEventListener('input', draw);
      island.addEventListener('change', draw);
      metric.addEventListener('change', draw);
      draw();

      const table = root.querySelector('#prov-table');
      let dir = -1;
      table.querySelectorAll('th button').forEach((button) => {
        button.addEventListener('click', () => {
          const key = button.getAttribute('data-sort');
          dir = -dir;
          const body = table.querySelector('tbody');
          const rows = [...body.querySelectorAll('tr')];
          if (key === 'name') rows.sort((a, b) => dir * a.getAttribute('data-name').localeCompare(b.getAttribute('data-name')));
          else rows.sort((a, b) => dir * (Number(a.getAttribute('data-' + key)) - Number(b.getAttribute('data-' + key))));
          rows.forEach((r) => body.appendChild(r));
          table.querySelectorAll('.sort-mark').forEach((m) => (m.textContent = ''));
          button.querySelector('.sort-mark').textContent = dir > 0 ? '▲' : '▼';
        });
      });
    },
  };
}

// ---------------------------------------------------------------------------
// Province detail
// ---------------------------------------------------------------------------

export function provinceView(id) {
  const province = findProvince(id);
  if (!province) return notFoundView(`No province called “${id}”.`);

  const totals = provinceTotals();
  const byPdrb = [...PROVINCES].sort((a, b) => b.pdrb - a.pdrb);
  const rank = byPdrb.findIndex((p) => p.id === province.id) + 1;
  const per = pdrbPerPerson(province);
  const nationalPer = pdrbPerPerson({ pdrb: totals.pdrb, population: totals.population });
  const siblings = PROVINCES.filter((p) => p.island === province.island).sort((a, b) => b.pdrb - a.pdrb);

  return {
    title: `${province.name} — Sagara`,
    html: `
      <nav aria-label="Breadcrumb" style="font-size:0.8rem;color:var(--muted);margin-bottom:10px">
        <a href="#/">Home</a> / <a href="#/provinces">Provinces</a> / ${esc(province.name)}
      </nav>

      <section class="detail-head">
        <div>
          <p class="eyebrow">${esc(province.island)} · capital ${esc(province.capital)}</p>
          <h1>${esc(province.name)}</h1>
          <p class="lede">Rank ${rank} of 34 by output. ${((province.pdrb / totals.pdrb) * 100).toFixed(1)}% of national output on ${((province.population / totals.population) * 100).toFixed(1)}% of the population.</p>
        </div>
      </section>

      <div class="metric-grid" style="margin-top:14px">
        <div class="card card-tight"><span class="metric-label">Population</span><div class="metric-value">${int(province.population)}</div><div class="metric-foot"><span>Census 2020</span></div></div>
        <div class="card card-tight"><span class="metric-label">Output 2024</span><div class="metric-value">${int(province.pdrb)}<span class="u">tn Rp</span></div><div class="metric-foot"><span>BPS</span></div></div>
        <div class="card card-tight"><span class="metric-label">Output per person</span><div class="metric-value">${per.toFixed(1)}<span class="u">m Rp</span></div><div class="metric-foot"><span>2024 ÷ 2020</span></div></div>
        <div class="card card-tight"><span class="metric-label">vs national average</span><div class="metric-value">${per >= nationalPer ? '+' : '−'}${Math.abs((per / nationalPer - 1) * 100).toFixed(0)}<span class="u">%</span></div><div class="metric-foot"><span>National ${nationalPer.toFixed(1)} m Rp</span></div></div>
      </div>

      <div class="detail-grid">
        <div class="card">
          <div class="section-head" style="margin-bottom:6px"><h2 style="font-size:1.05rem">Output by province, ${esc(province.island)}</h2></div>
          <div class="chart" id="prov-detail-chart"></div>
          <p class="chart-cap"><span>Gross regional product, 2024, trillion rupiah</span><span>Source: ${esc(PROVINCE_SOURCE.pdrb)}</span></p>
        </div>
        <aside class="card">
          <h3 style="margin-bottom:8px">At a glance</h3>
          <ul class="factlist">
            <li><span class="k">Island group</span><span class="v">${esc(province.island)}</span></li>
            <li><span class="k">Capital</span><span class="v">${esc(province.capital)}</span></li>
            <li><span class="k">Population (2020)</span><span class="v">${int(province.population)}</span></li>
            <li><span class="k">Output (2024)</span><span class="v">${int(province.pdrb)} tn Rp</span></li>
            <li><span class="k">Rank by output</span><span class="v">${rank} / 34</span></li>
            <li><span class="k">Provinces in group</span><span class="v">${siblings.length}</span></li>
          </ul>
          <hr class="rule" style="margin:12px 0">
          <p style="font-size:0.82rem;color:var(--ink-2)">Compare this province against another in the <a href="#/compare?mode=provinces&a=${province.id}">compare view</a>, or see all 34 in the <a href="#/provinces">explorer</a>.</p>
        </aside>
      </div>`,
    mount(root) {
      const chart = root.querySelector('#prov-detail-chart');
      if (chart) barChart(chart, siblings.map((p) => [p.name, p.pdrb, p.id === province.id ? 'this province' : '']), { unit: 'tn Rp', left: 150, aria: 'Output by province in ' + province.island });
    },
  };
}

// ---------------------------------------------------------------------------
// Compare
// ---------------------------------------------------------------------------
