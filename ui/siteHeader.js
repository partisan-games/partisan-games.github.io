import { isLocalCoinHost } from './DevelopmentCoins.js'

/** The links of the site's header, ui/siteHeader.html, to the development pages show only on the local server `hostname`. */
export function showDevLinks(hostname = location.hostname) {
  if (isLocalCoinHost(hostname)) for (const hidden of document.querySelectorAll('.site-links [data-dev]')) hidden.hidden = false
}
