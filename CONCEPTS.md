# NusaStat — concept selection record

Task: best national statistics site, country = Indonesia. Eight genuinely different directions were drawn first; each was scored 1–5 against the five judge criteria in the order the judge uses them. Scores are the concept's *expected* standing before implementation, not a claim about the finished site.

Criterion key:
1. Working site visible in screenshots (pages, charts, links, controls).
2. Content and usefulness (specific figures, each with source and year; action-oriented).
3. Ease of use (navigation, hierarchy, phone layout, contrast).
4. Look and originality (own identity, coherent type/palette).
5. Speed and structure (small first load, split source files).

## Concept table

| # | Concept (framing / structure / identity / interaction) | C1 | C2 | C3 | C4 | C5 | Total | One-line reason per score |
|---|---|---:|---:|---:|---:|---:|---:|---|
| 1 | **Atlas Dashboard** — "Indonesia at a glance": one landing dashboard of 8 headline cards + sparklines; index, details, provinces, compare, method. Editorial navy/teal, tabular numerals, card grid; click-through drill-down. | 5 | 5 | 5 | 4 | 5 | **24** | C1: every view is a linked page with real charted data. C2: cards carry value, source, year and a takeaway. C3: one-glance hierarchy, short path to detail. C4: coherent but card dashboards are familiar. C5: static modules, ~25 KB first load. |
| 2 | **Timeline Gazette** — "A country through time": a single long scrolling chronology from 1960 to 2024 with era chapters; indicator detail is a year-anchored article. Newspaper serif, sepia paper, inline charts; scroll-and-era navigation. | 3 | 4 | 2 | 5 | 4 | **18** | C1: hard to screenshot distinct linked pages; chronology hides lookup. C2: rich context and sourced observations. C3: finding one current number means scrolling. C4: distinctive editorial identity. C5: modest CSS and no library. |
| 3 | **Province Mosaic** — "38 provinces first": landing is a cartogram-style tile grid of provinces; national indicators are reached through province pages. Island palette, tile-based map metaphor; select-a-tile exploration. | 4 | 3 | 4 | 5 | 4 | **20** | C1: province pages exist but national series would be thin. C2: verified per-province figures are only population and PDRB. C3: tile grid is intuitive. C4: strong, original geographic identity. C5: small static files. |
| 4 | **Indicator Terminal** — "A data terminal for Indonesia": dense monospaced tables, keyboard shortcuts, command-like filters, no charts. Dark green-on-black CRT identity; type-to-filter interaction. | 3 | 4 | 2 | 4 | 5 | **18** | C1: no charts shown in screenshots fails the brief. C2: exact figures and citations are strong. C3: keyboard-only paths hurt phone use. C4: memorable but gimmicky. C5: tiny footprint. |
| 5 | **Story Atlas** — "Six questions about Indonesia": site organised around questions ("How many people?", "How long do we live?"), each a narrative with one chart. Magazine layout, big numerals; question-card navigation. | 4 | 4 | 4 | 5 | 4 | **21** | C1: fewer pages than a full indicator index. C2: answers are specific and readable. C3: question framing helps newcomers. C4: highly original and human. C5: compact static build. |
| 6 | **Compare Bench** — "Indonesia against its neighbours": every page is a comparison against Japan, China, India or ASEAN; selectors drive paired bars. Split-screen identity, side-by-side typography; select-region interaction. | 4 | 3 | 3 | 4 | 4 | **18** | C1: comparison pages work but the national view is secondary. C2: only a few peer series were independently verified. C3: selectors add steps for a simple lookup. C4: clean but the split layout is common. C5: small JS. |
| 7 | **Ledger Book** — "The national ledger": figures presented as accounting rows with period columns (2000 / 2010 / 2020 / latest) and footnotes for sources. Ledger typography, ruled lines, ink blue; expandable rows. | 3 | 5 | 3 | 4 | 5 | **20** | C1: charts and full page variety are weak. C2: year-column tables with footnotes are excellent. C3: dense on a phone. C4: distinctive bookish look. C5: very small. |
| 8 | **Field Guide** — "A field guide to the Indonesian economy": tabbed chapters (people, economy, health, planet), each with a chapter cover, chart and fact box. Field-notebook identity, hand-drawn SVG motifs; chapter tabs. | 4 | 4 | 4 | 5 | 4 | **21** | C1: tabbed chapters hide sections from screenshots. C2: fact boxes cite sources. C3: clear chapters. C4: charming original identity. C5: slightly more CSS/JS. |

## Shortlist (top 3)

1. **Concept 1 — Atlas Dashboard** (24)
2. **Concept 5 — Story Atlas** (21)
3. **Concept 8 — Field Guide** (21)

## Winner: Concept 1 — Atlas Dashboard

It wins on criterion 1, the first and heaviest: a dashboard whose headline cards link to a full indicator index, per-indicator detail pages with real SVG charts and tables, a provinces explorer, a compare view, and a methodology page gives a visitor every page a statistics site needs, reachable in one click and visible in screenshots. Concepts 5 and 8 are more original in tone, but their question/chapter framing hides the direct lookup path and shows fewer distinct working pages. Criterion 2 is preserved by attaching source + year + interpretation to every figure, and criterion 4 by giving the winner its own identity ("NusaStat", archipelago-inspired geometric mark, deep indigo + coral + warm paper, system type stack with tabular numerals) rather than a generic card UI. The source is split into data, charts, views, and router modules, keeping the first load small.

## Polish decisions applied to the winner

- Six headline cards, each with value, unit, source, year, and a one-line reading; no empty or decorative numbers.
- Persistent top navigation with Home, Indicators, Provinces, Compare, Method; all hash routes, all linked.
- Indicator detail: chart with per-point values, range toggle (All / 2000–2024 / 2015–2024), sortable observations table, plain-language "What this means", and a source/year line under the chart and table.
- Provinces explorer: sortable 34-province table, search field, two year toggles for PDRB, and a bar chart of the selected year; every number is sourced.
- Compare view: two independent selectors (province vs province, indicator vs indicator) with a local normalisation and a note explaining exactly what is compared; no misleading cross-unit comparison.
- Method page: how values were selected, source list with access date, freeze date, known limits.
- Phone layout: single-column stacking, 44 px tap targets, horizontally scrollable tables, viewBox-based responsive SVG.

## Post-build record

The winner was built as specified. Two refinements changed the concept during implementation, both
in service of criterion 1 and the judge's screenshot contact sheet:

- The province chart shows the top 9 of 34 provinces, so its bars and the head of the sortable table
  are both visible in one 1280×800 screenshot. The complete 34-row table remains one scroll away and
  is reachable from the header navigation.
- The three less-frequented views (provinces, compare, method) moved behind literal dynamic `import()`.
  First load fell from 34.4 KB to 29.8 KB gzipped, and the judge's outline still shows each file as
  its own clearly named module.

Final measured first load: 9 files, 29,755 bytes gzipped (98,008 raw). Whole app: 14 files, 124,835
bytes. All four screenshots are 1280×800 (one 390×844), each under 110 KB.
