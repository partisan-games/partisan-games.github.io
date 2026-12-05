import { isTouchScreen } from '/config.js'

/**
 * On a touch screen a game takes the whole screen, lying sideways where the browser lets it lock that way (owner); the
 * menu does not. The browser allows it only in direct answer to a tap, so it is asked before anything is awaited; a
 * browser that refuses, as Safari on an iPhone does, leaves the game as it is.
 */
export function fillScreen({ touch = isTouchScreen } = {}) {
  if (!touch || !document.fullscreenEnabled || document.fullscreenElement) return
  document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch(() => {})
}

/** Back on the menu, the page leaves the whole screen. */
export function leaveFullScreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
}
