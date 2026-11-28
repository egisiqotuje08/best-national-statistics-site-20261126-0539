# Sagara — Indonesia in figures

A national statistics site for **Indonesia**, built for the make.fun bounty
[Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539).

[![make.fun badge](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/egisiqotuje08/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/egisiqotuje08/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

## What it is

Sagara is a compact statistics desk for Indonesia: 34 national indicators and all 34 provinces,
every figure carrying the source that published it and the year it describes. It runs as static
files with no build step and makes **no network request** at runtime — the charts are SVG drawn by
the site's own JavaScript, the type is the system font stack, and every number is frozen into the
repository's data files.

- **Dashboard** — eight headline indicators with sparklines, an age-structure chart, provincial
  output, and a latest-observations table.
- **Indicator index** — searchable and filterable by topic, 35 indicators across nine subjects.
- **Indicator detail** (one page per indicator) — full series chart with a year-range toggle,
  sortable observation table, definition, "what this means" note, source and year.
- **Provinces explorer** — sortable 34-province table, search, island filter, and a bar chart that
  switches between output, population and output per person.
- **Province detail** — one page per province, with its island group's output comparison.
- **Compare** — two provinces side by side, or two national indicators on their own scales.
- **Method** — how figures were chosen, the sources, the reconciliation checks, and what the site
  deliberately does not do.

## Sources

| Source | Used for | Latest year |
|---|---|---|
| World Bank, World Development Indicators | National economic, social, health, energy and environment series (each page names its WDI indicator code) | 2024 |
| BPS Statistics Indonesia, Sensus Penduduk 2020 | Provincial population | 2020 |
| BPS Statistics Indonesia, regional accounts (PDRB) | Gross regional product by province | 2024 |

Two reconciliation checks were run when the data was frozen: the 34 provincial population counts sum
to 270,203,917 (the published census total), and the 34 provincial output figures for 2024 sum to
22,004 trillion rupiah (the published national total). The 2023 provincial table was dropped because
its rows do not reconcile with that year's national total.

This is an independent project. It is not affiliated with BPS, and it copies no BPS branding, logo,
layout or wording.

## Layout

```
app/
  index.html          the shell: one <main>, one stylesheet, one module script
  style.css           the whole visual system
  main.js             boot: paint shell, resolve hash, mount view
  router.js           hash routes, lazy view loading
  views.js            dashboard, indicator index, indicator detail
  views-provinces.js  provinces explorer and province page (loaded on demand)
  views-compare.js    compare view (loaded on demand)
  views-method.js     method page (loaded on demand)
  view-helpers.js     shared escaping and number formatting
  charts.js           SVG line, bar and sparkline builders
  data/indicators.js  indicator catalogue and plain-language readings
  data/series.js      frozen World Bank series, each with source and year
  data/provinces.js   frozen BPS census and PDRB figures
main.ts               copies app/ and screenshots/ to the output dir, writes dossier.json
serve.ts              tiny static server for local viewing
tools/shoot.py        takes the four screenshots from the running site
```

First load is 9 files, about 30 KB gzipped; the province, compare and method pages are fetched by
`import()` only when opened.

## Running it

```sh
node serve.ts                     # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` writes `out/app/`, `out/screenshots/` and `out/dossier.json`. Two runs produce identical
bytes.

## Licence

MIT. See `LICENSE`. The underlying figures belong to their publishers and are attributed on every
page that shows them.
