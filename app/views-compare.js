// app/views-compare.js — the compare page, loaded on demand. Two selectors drive either a pair of
// provinces with shared units, or two national series each on its own scale.
import { INDICATORS, CATEGORIES, findIndicator } from './data/indicators.js';
import { SERIES, latest } from './data/series.js';
import { PROVINCES, PROVINCE_SOURCE, findProvince, provinceTotals, pdrbPerPerson } from './data/provinces.js';
import { lineChart, barChart } from './charts.js';
import { esc, int, compact } from './view-helpers.js';

export function compareView(params) {
  const mode = params.get('mode') === 'indicators' ? 'indicators' : 'provinces';
  const provinceOptions = (selected) => [...PROVINCES]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => `<option value="${p.id}"${p.id === selected ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  const indicatorOptions = (selected) => INDICATORS
    .map((i) => `<option value="${i.id}"${i.id === selected ? ' selected' : ''}>${esc(i.title)}</option>`).join('');

  const aProvince = findProvince(params.get('a')) ?? findProvince('jakarta');
  const bProvince = findProvince(params.get('b')) ?? findProvince('papua');
  const aIndicator = findIndicator(params.get('a')) ?? findIndicator('population');
  const bIndicator = findIndicator(params.get('b')) ?? findIndicator('gdp');
  const totals = provinceTotals();

  const provincePanel = `
    <div class="controls">
      <div class="field" style="flex:1 1 200px"><label for="cmp-a">First province</label><select id="cmp-a">${provinceOptions(aProvince.id)}</select></div>
      <div class="field" style="flex:1 1 200px"><label for="cmp-b">Second province</label><select id="cmp-b">${provinceOptions(bProvince.id)}</select></div>
    </div>
    <div class="compare-grid">
      <div class="card">
        <div class="chart" id="cmp-prov-chart"></div>
        <p class="chart-cap"><span>Output 2024, trillion rupiah</span><span>Source: ${esc(PROVINCE_SOURCE.pdrb)}</span></p>
      </div>
      <div class="card" id="cmp-prov-table"></div>
    </div>`;

  const indicatorPanel = `
    <div class="controls">
      <div class="field" style="flex:1 1 200px"><label for="cmp-ia">First indicator</label><select id="cmp-ia">${indicatorOptions(aIndicator.id)}</select></div>
      <div class="field" style="flex:1 1 200px"><label for="cmp-ib">Second indicator</label><select id="cmp-ib">${indicatorOptions(bIndicator.id)}</select></div>
    </div>
    <p style="font-size:0.82rem;color:var(--muted);margin:-6px 0 14px">Two indicators can have different units, so each keeps its own vertical scale. The table below puts the numbers side by side.</p>
    <div class="compare-grid">
      <div class="card"><h3 id="cmp-title-a" style="margin-bottom:6px"></h3><div class="chart" id="cmp-chart-a"></div><p class="chart-cap" id="cmp-cap-a"></p></div>
      <div class="card"><h3 id="cmp-title-b" style="margin-bottom:6px"></h3><div class="chart" id="cmp-chart-b"></div><p class="chart-cap" id="cmp-cap-b"></p></div>
    </div>
    <div class="table-scroll" style="margin-top:16px" id="cmp-ind-table"></div>`;

  return {
    title: 'Compare — Sagara',
    html: `
      <section class="page-head">
        <p class="eyebrow">Side by side</p>
        <h1>Compare</h1>
        <p class="lede">Two provinces, or two national indicators. Province figures use the same sources as the explorer; indicator figures come from the same frozen series as the detail pages.</p>
      </section>
      <div class="seg" style="margin-bottom:14px" role="group" aria-label="Compare mode">
        <button data-mode="provinces" aria-pressed="${mode === 'provinces'}">Provinces</button>
        <button data-mode="indicators" aria-pressed="${mode === 'indicators'}">Indicators</button>
      </div>
      <div id="cmp-body">${mode === 'provinces' ? provincePanel : indicatorPanel}</div>`,
    mount(root) {
      root.querySelectorAll('[data-mode]').forEach((button) => {
        button.addEventListener('click', () => {
          const next = button.getAttribute('data-mode');
          location.hash = `#/compare?mode=${next}`;
        });
      });

      if (mode === 'provinces') {
        const selA = root.querySelector('#cmp-a');
        const selB = root.querySelector('#cmp-b');
        const chart = root.querySelector('#cmp-prov-chart');
        const table = root.querySelector('#cmp-prov-table');

        const draw = () => {
          const a = findProvince(selA.value);
          const b = findProvince(selB.value);
          barChart(chart, [[a.name, a.pdrb, 'first'], [b.name, b.pdrb, 'second']], { unit: 'tn Rp', left: 140, aria: 'Output of two provinces' });
          const rows = [
            ['Population (2020 census)', int(a.population), int(b.population)],
            ['Output 2024 (tn Rp)', int(a.pdrb), int(b.pdrb)],
            ['Output per person (m Rp)', pdrbPerPerson(a).toFixed(1), pdrbPerPerson(b).toFixed(1)],
            ['Share of national output', ((a.pdrb / totals.pdrb) * 100).toFixed(1) + '%', ((b.pdrb / totals.pdrb) * 100).toFixed(1) + '%'],
            ['Island group', esc(a.island), esc(b.island)],
            ['Capital', esc(a.capital), esc(b.capital)],
          ];
          table.innerHTML = `<h3 style="margin-bottom:8px">${esc(a.name)} vs ${esc(b.name)}</h3>
            <table style="min-width:0">
              <thead><tr><th>Measure</th><th class="num">${esc(a.name)}</th><th class="num">${esc(b.name)}</th></tr></thead>
              <tbody>${rows.map(([k, x, y]) => `<tr><td>${k}</td><td class="num">${x}</td><td class="num">${y}</td></tr>`).join('')}</tbody>
            </table>
            <p style="font-size:0.74rem;color:var(--muted);margin-top:8px">Population: ${esc(PROVINCE_SOURCE.population)}. Output: ${esc(PROVINCE_SOURCE.pdrb)}, 2024.</p>`;
        };
        selA.addEventListener('change', draw);
        selB.addEventListener('change', draw);
        draw();
      } else {
        const selA = root.querySelector('#cmp-ia');
        const selB = root.querySelector('#cmp-ib');
        const draw = () => {
          const a = findIndicator(selA.value);
          const b = findIndicator(selB.value);
          root.querySelector('#cmp-title-a').textContent = a.title;
          root.querySelector('#cmp-title-b').textContent = b.title;
          const sa = SERIES[a.series];
          const sb = SERIES[b.series];
          lineChart(root.querySelector('#cmp-chart-a'), [{ label: a.title, color: '#0d5f57', points: sa.points }], { unit: a.unitShort || '', height: 250, aria: a.title });
          lineChart(root.querySelector('#cmp-chart-b'), [{ label: b.title, color: '#b84226', points: sb.points }], { unit: b.unitShort || '', height: 250, aria: b.title });
          root.querySelector('#cmp-cap-a').innerHTML = `<span>${a.unit} · ${sa.points[0][0]}–${sa.points[sa.points.length - 1][0]}</span><span>${esc(sa.source)} · ${sa.sourceYear}</span>`;
          root.querySelector('#cmp-cap-b').innerHTML = `<span>${b.unit} · ${sb.points[0][0]}–${sb.points[sb.points.length - 1][0]}</span><span>${esc(sb.source)} · ${sb.sourceYear}</span>`;

          const la = latest(a.series);
          const lb = latest(b.series);
          root.querySelector('#cmp-ind-table').innerHTML = `<table>
            <thead><tr><th>Indicator</th><th class="num">Latest</th><th class="num">Year</th><th class="num">First in file</th><th class="num">Change</th><th>Source</th></tr></thead>
            <tbody>
              <tr><td>${esc(a.title)}</td><td class="num">${compact(la.value, '')} ${esc(a.unitShort)}</td><td class="num">${la.year}</td><td class="num">${compact(sa.points[0][1], '')} (${sa.points[0][0]})</td><td class="num">${(la.value - sa.points[0][1] >= 0 ? '+' : '−') + compact(Math.abs(la.value - sa.points[0][1]), '')}</td><td>${esc(sa.source)}</td></tr>
              <tr><td>${esc(b.title)}</td><td class="num">${compact(lb.value, '')} ${esc(b.unitShort)}</td><td class="num">${lb.year}</td><td class="num">${compact(sb.points[0][1], '')} (${sb.points[0][0]})</td><td class="num">${(lb.value - sb.points[0][1] >= 0 ? '+' : '−') + compact(Math.abs(lb.value - sb.points[0][1]), '')}</td><td>${esc(sb.source)}</td></tr>
            </tbody></table>`;
        };
        selA.addEventListener('change', draw);
        selB.addEventListener('change', draw);
        draw();
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Method / about
// ---------------------------------------------------------------------------
