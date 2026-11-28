// app/charts.js — hand-drawn SVG charts. One job: turn frozen [year, value] arrays into responsive
// line/bar charts and small sparklines. Uses viewBox coordinates only (no canvas, no library), and
// attaches hover/focus handlers through the chart root so every point can be inspected.

const SVG_NS = 'http://www.w3.org/2000/svg';
const C = {
  sea: '#0d5f57',
  seaTint: '#e2eeea',
  coral: '#b84226',
  coralTint: '#fbe6df',
  ink: '#14202c',
  muted: '#586471',
  line: '#ddd5c6',
  gold: '#a8762a',
};

// Short, honest axis labels for large numbers; the tooltip always carries the exact value.
export function formatValue(value, unit = '') {
  if (value == null || Number.isNaN(value)) return '—';
  const abs = Math.abs(value);
  let text;
  if (abs >= 1e12) text = (value / 1e12).toFixed(2) + ' tn';
  else if (abs >= 1e9) text = (value / 1e9).toFixed(1) + ' bn';
  else if (abs >= 1e6) text = (value / 1e6).toFixed(1) + ' M';
  else if (abs >= 1000) text = value.toLocaleString('en-US', { maximumFractionDigits: 0 });
  else if (abs >= 100) text = value.toFixed(1);
  else if (abs >= 10) text = value.toFixed(2);
  else text = Number(value.toFixed(3)).toString();
  return text + (unit ? ' ' + unit : '');
}

function el(name, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (parent) parent.appendChild(node);
  return node;
}

function niceMax(max) {
  if (max <= 0) return 1;
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
  const scaled = max / magnitude;
  const step = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 2.5 ? 2.5 : scaled <= 5 ? 5 : 10;
  return step * magnitude;
}

// Build the shared chart frame: plot rectangle, horizontal gridlines with labels, and year ticks.
function frame(svg, opts) {
  const { width, height, pad, yMin, yMax, years, unit } = opts;
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const x = (year) => pad.left + ((year - years[0]) / Math.max(1, years[years.length - 1] - years[0])) * plotW;
  const y = (value) => pad.top + plotH - ((value - yMin) / (yMax - yMin)) * plotH;

  for (let i = 0; i <= 4; i++) {
    const yy = pad.top + (plotH * i) / 4;
    el('line', { x1: pad.left, x2: width - pad.right, y1: yy, y2: yy, stroke: C.line, 'stroke-width': 1 }, svg);
    const value = yMax - ((yMax - yMin) * i) / 4;
    const label = el('text', {
      x: pad.left - 7, y: yy + 3.5, 'text-anchor': 'end',
      'font-size': 10, fill: C.muted, 'font-family': 'system-ui, sans-serif',
    }, svg);
    label.textContent = formatValue(value, '');
  }

  const tickYears = [];
  if (years.length) {
    tickYears.push(years[0]);
    const span = years[years.length - 1] - years[0];
    const stride = span <= 12 ? 2 : span <= 30 ? 5 : 10;
    for (let y2 = Math.ceil(years[0] / stride) * stride; y2 < years[years.length - 1]; y2 += stride) {
      if (y2 !== years[0]) tickYears.push(y2);
    }
    if (tickYears[tickYears.length - 1] !== years[years.length - 1]) tickYears.push(years[years.length - 1]);
  }
  for (const year of tickYears) {
    const label = el('text', {
      x: x(year), y: height - 6, 'text-anchor': 'middle',
      'font-size': 10, fill: C.muted, 'font-family': 'system-ui, sans-serif',
    }, svg);
    label.textContent = String(year);
  }
  if (unit) {
    const u = el('text', { x: pad.left, y: 12, 'font-size': 10, fill: C.muted, 'font-family': 'system-ui, sans-serif' }, svg);
    u.textContent = unit;
  }
  return { x, y, plotW, plotH };
}

// One or more series: each entry is {label, color, points, dashed}.
export function lineChart(root, seriesList, options = {}) {
  root.innerHTML = '';
  const nonEmpty = seriesList.filter((s) => s.points && s.points.length);
  if (!nonEmpty.length) {
    root.innerHTML = '<p class="muted">No observations in this range.</p>';
    return;
  }

  const width = 760;
  const height = options.height ?? 300;
  const pad = { left: 62, right: 16, top: 20, bottom: 32 };
  const all = nonEmpty.flatMap((s) => s.points);
  const years = [...new Set(all.map((p) => p[0]))].sort((a, b) => a - b);
  const values = all.map((p) => p[1]);
  let yMin = Math.min(0, ...values);
  let yMax = niceMax(Math.max(...values));
  if (options.zeroBased === false) {
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const padY = (hi - lo) * 0.12 || Math.abs(hi) * 0.1 || 1;
    yMin = lo - padY;
    yMax = hi + padY;
  }
  if (yMax === yMin) yMax = yMin + 1;
  const svg = el('svg', {
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    'aria-label': (options.aria ?? 'Line chart') + '. Values are listed in the table below.',
  }, root);
  const { x, y } = frame(svg, { width, height, pad, yMin, yMax, years, unit: options.unit ?? '' });

  const tip = document.createElement('div');
  tip.className = 'chart-tip';
  root.appendChild(tip);

  const showTip = (event, year, value, label, color) => {
    tip.innerHTML = `<b>${year}</b> · ${formatValue(value)}${options.unit ? ' ' + options.unit : ''} · ${label}`;
    tip.style.left = event.clientX - root.getBoundingClientRect().left + 'px';
    tip.style.top = event.clientY - root.getBoundingClientRect().top + 'px';
    tip.classList.add('on');
  };
  const hideTip = () => tip.classList.remove('on');

  for (const series of nonEmpty) {
    const color = series.color ?? C.sea;
    const d = series.points.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(2)},${y(p[1]).toFixed(2)}`).join(' ');
    el('path', {
      d, fill: 'none', stroke: color, 'stroke-width': 2.4,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      'stroke-dasharray': series.dashed ? '5 4' : '',
    }, svg);

    for (const [year, value] of series.points) {
      const dot = el('circle', {
        cx: x(year), cy: y(value), r: 3.4,
        fill: color, stroke: '#fffdf8', 'stroke-width': 1.4,
        tabindex: 0,
        role: 'img',
        'aria-label': `${year}: ${formatValue(value)} ${options.unit ?? ''} ${series.label}`,
      }, svg);
      dot.style.cursor = 'crosshair';
      dot.addEventListener('mouseenter', (event) => showTip(event, year, value, series.label, color));
      dot.addEventListener('mousemove', (event) => showTip(event, year, value, series.label, color));
      dot.addEventListener('mouseleave', hideTip);
      dot.addEventListener('focus', () => {
        tip.innerHTML = `<b>${year}</b> · ${formatValue(value)} ${options.unit ?? ''} · ${series.label}`;
        tip.style.left = x(year) / width * root.clientWidth + 'px';
        tip.style.top = y(value) / height * root.clientHeight + 'px';
        tip.classList.add('on');
      });
      dot.addEventListener('blur', hideTip);
    }
  }
}

// Horizontal bar chart, used by the province explorer. Values are [label, number, meta].
export function barChart(root, items, options = {}) {
  root.innerHTML = '';
  if (!items.length) {
    root.innerHTML = '<p class="muted">No provinces match this filter.</p>';
    return;
  }
  const rowH = options.rowHeight ?? 27;
  const width = 760;
  const left = options.left ?? 150;
  const right = 92;
  const top = 6;
  const height = top + items.length * rowH + 6;
  const max = Math.max(...items.map((item) => item[1])) || 1;
  const scale = (width - left - right) / max;

  const svg = el('svg', {
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    'aria-label': options.aria ?? 'Bar chart of provinces',
  }, root);
  const tip = document.createElement('div');
  tip.className = 'chart-tip';
  root.appendChild(tip);

  items.forEach(([label, value, meta], i) => {
    const yy = top + i * rowH;
    const name = el('text', {
      x: left - 8, y: yy + rowH / 2 + 4, 'text-anchor': 'end', 'font-size': 11.5,
      fill: C.ink, 'font-family': 'system-ui, sans-serif',
    }, svg);
    name.textContent = label;
    el('rect', {
      x: left, y: yy + (rowH - 17) / 2, width: Math.max(1, value * scale), height: 17,
      rx: 3, fill: options.color ?? C.sea,
    }, svg);
    const num = el('text', {
      x: left + Math.max(1, value * scale) + 7, y: yy + rowH / 2 + 4,
      'font-size': 11, fill: C.ink, 'font-family': 'system-ui, sans-serif', 'font-weight': 600,
    }, svg);
    num.textContent = formatValue(value, options.unit ?? '');
    const hit = el('rect', { x: 0, y: yy, width, height: rowH, fill: 'transparent' }, svg);
    hit.style.cursor = 'help';
    hit.addEventListener('mouseenter', (event) => {
      tip.innerHTML = `<b>${label}</b> · ${formatValue(value)} ${options.unit ?? ''}${meta ? ' · ' + meta : ''}`;
      tip.style.left = event.clientX - root.getBoundingClientRect().left + 'px';
      tip.style.top = event.clientY - root.getBoundingClientRect().top + 'px';
      tip.classList.add('on');
    });
    hit.addEventListener('mouseleave', () => tip.classList.remove('on'));
  });
}

// Small sparkline for the home cards; deliberately no axes, the value is printed beside it.
export function sparkline(root, points, color = C.sea) {
  root.innerHTML = '';
  if (points.length < 2) return;
  const width = 180;
  const height = 30;
  const values = points.map((p) => p[1]);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const svg = el('svg', { viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, root);
  const d = points.map((p, i) => {
    const px = (i / (points.length - 1)) * width;
    const py = height - 2 - ((p[1] - lo) / span) * (height - 5);
    return `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(' ');
  el('path', { d, fill: 'none', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  const last = points[points.length - 1];
  el('circle', { cx: width - 1, cy: height - 2 - ((last[1] - lo) / span) * (height - 5), r: 2.6, fill: color }, svg);
}

// The archipelago mark in the header. Geometry only, no external image or brand.
export function brandMark() {
  return `<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
    <rect x="0.5" y="0.5" width="31" height="31" rx="8" fill="#0d5f57"/>
    <path d="M5 20c3-3 5-3 8 0s5 3 8 0 4-2 6 0" fill="none" stroke="#faf7f0" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M7 15c2.5-3.5 5-3.5 7.5 0s5 3.5 7.5 0" fill="none" stroke="#e8a06b" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="16" cy="8" r="2.2" fill="#b84226"/>
  </svg>`;
}

const COLORS = [C.sea, C.coral, C.gold, '#5b6bb1'];
export function seriesColor(index) {
  return COLORS[index % COLORS.length];
}