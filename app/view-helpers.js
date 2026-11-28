// Shared view helpers for the lazily loaded pages. Kept in its own file so chart/dom code is not
// duplicated between the province and compare modules.
import { formatValue } from './charts.js';

export const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const int = (value) => Math.round(value).toLocaleString('en-US');
export const compact = (value, unit = '') => formatValue(value, unit);
