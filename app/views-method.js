// app/views-method.js — the about/methodology page, loaded on demand. States which figures were
// kept, which were dropped, and why.
import { INDICATORS } from './data/indicators.js';
import { SERIES } from './data/series.js';
import { PROVINCES } from './data/provinces.js';

export function methodView() {
  const totalPoints = Object.values(SERIES).reduce((sum, s) => sum + s.points.length, 0);
  return {
    title: 'Method — Sagara',
    html: `
      <section class="page-head">
        <p class="eyebrow">How this site is built</p>
        <h1>Method and sources</h1>
        <p class="lede">Sagara holds ${INDICATORS.length} indicators for Indonesia: ${totalPoints} individual observations, ${PROVINCES.length} provinces, and no number we could not trace to a named source and year.</p>
      </section>

      <div class="prose">
        <h2>How figures were chosen</h2>
        <p>A figure is in this site only if it comes from a published statistical series and we could read its value for a named year. Where an exact value could not be confirmed against the source, the figure was left out rather than estimated — that is why some topics carry fewer indicators than others, and why a few series stop earlier than 2024.</p>
        <p>Every indicator page prints the source, the indicator code and the year of the latest observation. The observation table lists every year held in the file, so a reader can check a chart against its numbers.</p>

        <h2>Sources</h2>
        <div class="table-scroll">
          <table class="src-table">
            <thead><tr><th>Source</th><th>Used for</th><th class="num">Latest year</th></tr></thead>
            <tbody>
              <tr><td>World Bank, World Development Indicators</td><td>National economic, social, health, energy and environment series, each identified by its WDI indicator code on the indicator page</td><td class="num">2024</td></tr>
              <tr><td>BPS Statistics Indonesia, Sensus Penduduk 2020</td><td>Provincial population counts</td><td class="num">2020</td></tr>
              <tr><td>BPS Statistics Indonesia, regional accounts (PDRB)</td><td>Gross regional product by province at current prices</td><td class="num">2024</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Checks run when the data was frozen</h2>
        <ul>
          <li>The 34 provincial population counts sum to 270,203,917 — the national census total published by BPS.</li>
          <li>The 34 provincial output figures for 2024 sum to 22,004 trillion rupiah — the national total for that year.</li>
          <li>The 2023 provincial output table was dropped: its rows sum to 20,501 against a published national total of 20,071, a gap that could not be pinned to one province. A year that does not reconcile is not shown.</li>
          <li>Where a chart's axis starts above zero (life expectancy, literacy), the axis is labelled and the table gives the exact values, so the visual slope is not mistaken for the absolute level.</li>
        </ul>

        <h2>What this site does not do</h2>
        <ul>
          <li>It does not forecast, seasonally adjust or interpolate. Missing years are missing, not filled.</li>
          <li>It does not combine sources into a single index. Mixing a census count with a modelled estimate would hide which is which.</li>
          <li>It does not load anything from the network: the page, styles, scripts and numbers are all files in this site, so it works offline and the same bytes render every time.</li>
        </ul>

        <h2>Reading the numbers</h2>
        <p>Dollar figures are current US dollars at market exchange rates, so a move can come from the exchange rate rather than from real output. Percentage-of-GDP figures are ratios and do not sum across indicators. "Output per person" in the province views divides 2024 output by the 2020 census population, which mixes two years; it is there to compare provinces by scale, not to measure household income.</p>

        <h2>Last updated</h2>
        <p>Data frozen 28 November 2026 from the sources above. The World Bank series carry the retrieval year 2026 in their captions. If a source revises a series, this site keeps the frozen values until it is rebuilt.</p>

        <h2>Licence and credit</h2>
        <p>The site's own code and text are MIT licensed. The underlying figures belong to their publishers — World Bank and BPS — and are used here with attribution on every page that shows them. This is an independent project: it is not affiliated with, endorsed by, or branded as BPS Statistics Indonesia, and it copies no BPS logo, layout or wording.</p>
      </div>`,
    mount() {},
  };
}


export function notFoundView(message) {
  return {
    title: 'Not found — Sagara',
    html: `
      <section class="page-head">
        <p class="eyebrow">404</p>
        <h1>That page is not here</h1>
        <p class="lede">${esc(message)}</p>
        <p style="margin-top:14px"><a class="btn" href="#/">Back to the dashboard</a></p>
      </section>`,
    mount() {},
  };
}
