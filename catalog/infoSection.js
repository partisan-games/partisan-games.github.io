const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char] ?? '&#39;')

/** The Info of every block of the catalog, in one place under its health: `rows` of [label, value]; none shows nothing. */
export function infoSection(rows) {
  if (!rows.length) return ''
  return `<fieldset class="catalog-info"><legend>Info</legend><dl class="catalog-stats">${
    rows.map(([label, value]) => `<dt>${label}</dt><dd>${escape(value)}</dd>`).join('')}</dl></fieldset>`
}
