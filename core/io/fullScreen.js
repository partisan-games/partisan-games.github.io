import { isTouchScreen } from '/config.js'

/**
 * On a touch screen the page takes the whole screen from the tap that opens a game, lying sideways where the browser
 * lets it lock that way, and keeps it, back on the menu too, as the games need it all the time (owner). The browser
 * allows it only in direct answer to a tap, so it is asked before anything is awaited; a browser that refuses, as
 * Safari on an iPhone does, leaves the game as it is.
 */
export function fillScreen({ touch = isTouchScreen } = {}) {
  if (!touch || !document.fullscreenEnabled || document.fullscreenElement) return
  document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch(() => {})
}

