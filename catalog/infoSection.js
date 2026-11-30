const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char] ?? '&#39;')

/** The Info of every block of the catalog, in one place under its health, folded unless `open`: `rows` of [label, value]; none shows nothing. */
export function infoSection(rows, open = false) {
  if (!rows.length) return ''
  return `<details class="catalog-info"${open ? ' open' : ''}><summary>Info</summary><dl class="catalog-stats">${
    rows.map(([label, value]) => `<dt>${label}</dt><dd>${escape(value)}</dd>`).join('')}</dl></details>`
}
