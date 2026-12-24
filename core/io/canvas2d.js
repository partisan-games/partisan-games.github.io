import { isHandheld } from '/config.js'
import { fitToDisplay, onDisplayResize } from './display.js'

export const canvas2d = document.getElementById('canvas-2d')
export const ctx = canvas2d.getContext('2d')

canvas2d.style.display = 'none'

const fit = () => fitToDisplay(canvas2d)
fit()
onDisplayResize(fit)

/** A screen lower than this many pixels is a phone's, which shows a smaller part of the world, drawn bigger. */
const phoneHeight = 500

/**
 * The screen's height in `unit`: `svh` with the browser's bars shown, as a phone's browser shows a game, whose page
 * does not scroll, once it has begun, or `lvh` with them hidden; 0 where the browser does not know it.
 */
const screenHeightIn = unit => {
  const probe = document.createElement('div')
  probe.style.cssText = `position: fixed; width: 0; height: 100${unit}; visibility: hidden`
  document.body.append(probe)
  const { height } = probe.getBoundingClientRect()
  probe.remove()
  return height
}

/**
 * What of the world the screen shows, in the world's pixels. `required` is the part a scene must always show, `{ width,
 * height }`, and `phone` the smaller one it shows on a phone, if it has one: it is scaled to fit the screen whole, and
 * the rest of the screen shows more of the world around it, so a game looks alike on every screen (owner, 2026-11-28);
 * `scale` is the screen's pixels to one of the world's. With nothing required, the world is drawn one to one.
 * A game lays its world out once, for the screen as it starts, and `held` keeps that world: when the screen then
 * changes, as a browser's bar appears or a phone turns, the same world is scaled to fit it whole and centred, `offset`
 * screen pixels from the corner, instead of running off the screen (owner).
 */
export const viewport = {
  required: null,
  phone: null,
  /** The world laid out for the screen a game started on, `{ width, height }`, or null when none is held. */
  held: null,
  /**
   * Whether games are played on this screen only lying sideways, as on a phone or a tablet, where one held upright is
   * asked to turn: it is then measured as turned already, so a game laid out before the turn fits the screen after it.
   */
  sideways: isHandheld,
  /** The screen's size in its pixels, as the game is played on it. */
  get screen() {
    const { width, height } = canvas2d
    return this.sideways && height > width ? { width: height, height: width } : { width, height }
  },
  /** Whether the screen is a phone's and the scene shows a smaller part there. */
  get onPhone() {
    return this.held ? this.held.onPhone : Boolean(this.phone) && this.screen.height < phoneHeight
  },
  /**
   * Keeps the world for the screen a game starts on, for a game that lays it out now; only one that asks for a part is
   * held. A screen lying sideways is taken as low as with the browser's bars shown, as they come back once the game's
   * page cannot scroll, so the world then fills it instead of leaving it empty at the sides (owner), even when the game
   * begins with the screen held upright and turned only then.
   */
  hold() {
    this.held = null
    const { shown } = this
    if (!shown) return
    const screen = { ...this.screen }
    const withBars = screenHeightIn('svh')
    if (canvas2d.width >= canvas2d.height) {
      if (withBars > 0) screen.height = Math.min(screen.height, withBars)
    } else if (this.sideways && withBars > 0)
      // measured as turned, a screen held upright loses its bars' height, much the same either way, once it turns
      screen.height -= Math.max(0, screenHeightIn('lvh') - withBars)

    const scale = Math.min(screen.width / shown.width, screen.height / shown.height)
    this.held = { width: screen.width / scale, height: screen.height / scale, onPhone: this.onPhone }
  },
  /** The part of the world the screen must show now. */
  get shown() {
    return this.onPhone ? this.phone : this.required
  },
  get scale() {
    const { screen } = this, shown = this.held ?? this.shown
    return shown ? Math.min(screen.width / shown.width, screen.height / shown.height) : 1
  },
  get width() {
    return this.held?.width ?? this.screen.width / this.scale
  },
  get height() {
    return this.held?.height ?? this.screen.height / this.scale
  },
  /** Where the held world's top-left corner is on the screen, in its pixels, so it stands centred. */
  get offset() {
    const { screen, scale } = this
    return { x: (screen.width - this.width * scale) / 2, y: (screen.height - this.height * scale) / 2 }
  },
}

/** The 2D sky fades from blue overhead to light blue at the ground. */
export const skyColors = { deep: 'blue', clear: '#3299CC', horizon: 'lightblue' }

export function drawSky(groundLevel, skyColor = skyColors.deep, horizonColor = skyColors.horizon, gradientStart = 0) {
  const ctx = canvas2d.getContext('2d')
  ctx.fillStyle = skyColor
  if (horizonColor) {
    const preliv = ctx.createLinearGradient(0, gradientStart, 0, groundLevel)
    preliv.addColorStop(0, skyColor)
    preliv.addColorStop(1, horizonColor)
    ctx.fillStyle = preliv
  }
  ctx.fillRect(0, 0, viewport.width, groundLevel)
}

export default canvas2d
