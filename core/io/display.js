/**
 * The screen of a game: the part of the page the screen shows, in CSS pixels, its `left` and `top` on the page and its
 * `width` and `height`. A zoomed or moved page shows only a part of itself, which a game then fills: its canvases take
 * this size and its fixed windows, HUD and controls stand in it (`.game-link body` in ui/style.css, which reads it from
 * `--screen-left`, `--screen-top`, `--screen-width` and `--screen-height`). The one place that measures it and hears it
 * change, as a phone turns, a window is resized, the page is zoomed or a browser's bar or scrollbar comes and goes.
 */
const sizeListeners = new Set()

function measure() {
  const view = window.visualViewport
  return view
    ? { left: view.offsetLeft, top: view.offsetTop, width: view.width, height: view.height }
    : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
}

let area = measure()

function publish() {
  const root = document.documentElement
  const { style } = root
  for (const [key, value] of Object.entries(area)) style.setProperty(`--screen-${key}`, `${value}px`)
  root.toggleAttribute('data-short-landscape', area.height <= 500 && area.width > area.height)
}

/** Takes the screen anew; a moved one only moves the game's frame, one of a new size is told to who draws on it. */
function update() {
  const next = measure()
  const moved = next.left !== area.left || next.top !== area.top
  const resized = next.width !== area.width || next.height !== area.height
  if (!moved && !resized) return
  area = next
  publish()
  if (resized) for (const listener of [...sizeListeners]) listener(area)
}

publish()
window.addEventListener('resize', update)
window.visualViewport?.addEventListener('resize', update)
window.visualViewport?.addEventListener('scroll', update)
// a scrollbar that goes as a game takes the page widens the screen with no event of the window's
new ResizeObserver(update).observe(document.documentElement)

/** The screen of a game as it is now, `{ left, top, width, height }`. */
export const displayArea = () => area

/** Tells `listener` the screen each time its size changes; the function returned stops it. */
export function onDisplayResize(listener) {
  sizeListeners.add(listener)
  return () => sizeListeners.delete(listener)
}

/** Gives a canvas over the whole screen the screen's size in its pixels, only when it has another: a new size wipes it. */
export function fitToDisplay(canvas) {
  const width = Math.round(area.width), height = Math.round(area.height)
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
}

/**
 * Where a pointer `event` is on the screen of a game, from its top-left corner: the body, which frames the game, is
 * measured as the event is, so both stand on the page alike however the browser counts them.
 */
export function pointOnDisplay({ clientX, clientY }) {
  const { left, top } = document.body.getBoundingClientRect()
  return { x: clientX - left, y: clientY - top }
}
