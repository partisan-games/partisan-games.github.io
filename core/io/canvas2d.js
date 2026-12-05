import { isTouchScreen } from '/config.js'

export const canvas2d = document.getElementById('canvas-2d')
export const ctx = canvas2d.getContext('2d')

canvas2d.style.display = 'none'

const resize = () => {
  canvas2d.width = window.innerWidth
  canvas2d.height = window.innerHeight
}

resize()
window.addEventListener('resize', resize)
screen.orientation.addEventListener('change', resize)

/** A screen lower than this many pixels is a phone's, which shows a smaller part of the world, drawn bigger. */
const phoneHeight = 500

/**
 * What of the world the screen shows, in the world's pixels. `required` is the part a scene must always show, `{ width,
 * height }`, and `phone` the smaller one it shows on a phone, if it has one: it is scaled to fit the screen whole, and
 * the rest of the screen shows more of the world around it, so a game looks alike on every screen (owner, 2026-11-28);
 * `scale` is the screen's pixels to one of the world's. With nothing required, the world is drawn one to one.
 */
export const viewport = {
  required: null,
  phone: null,
  /**
   * Whether games are played on this screen only lying sideways, as on a touch screen, where one held upright is asked
   * to turn: it is then measured as turned already, so a game laid out before the turn fits the screen after it.
   */
  sideways: isTouchScreen,
  /** The screen's size in its pixels, as the game is played on it. */
  get screen() {
    const { width, height } = canvas2d
    return this.sideways && height > width ? { width: height, height: width } : { width, height }
  },
  /** Whether the screen is a phone's and the scene shows a smaller part there. */
  get onPhone() {
    return Boolean(this.phone) && this.screen.height < phoneHeight
  },
  /** The part of the world the screen must show now. */
  get shown() {
    return this.onPhone ? this.phone : this.required
  },
  get scale() {
    const { shown, screen } = this
    return shown ? Math.min(screen.width / shown.width, screen.height / shown.height) : 1
  },
  get width() {
    return this.screen.width / this.scale
  },
  get height() {
    return this.screen.height / this.scale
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
