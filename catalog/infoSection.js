const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char] ?? '&#39;')

/**
 * The Info of every block of the catalog, in one place under its health, folded unless `open`: its `intro`, a sentence
 * of what it is, above `rows` of [label, value] (owner); nothing shows nothing.
 */
export function infoSection(rows, open = false, intro = '') {
  if (!rows.length && !intro) return ''
  return `<details class="catalog-info"${open ? ' open' : ''}><summary>Info</summary>${
    intro ? `<p class="catalog-intro">${escape(intro)}</p>` : ''}<dl class="catalog-stats">${
    rows.map(([label, value]) => `<dt>${label}</dt><dd>${escape(value)}</dd>`).join('')}</dl></details>`
}
