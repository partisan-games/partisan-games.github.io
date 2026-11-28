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

/**
 * What of the world the screen shows, in the world's pixels. `required` is the part a scene must always show, `{ width,
 * height }`: it is scaled to fit the screen whole, and the rest of the screen shows more of the world around it, so a
 * game looks alike on every screen (owner, 2026-11-28); `scale` is the screen's pixels to one of the world's. With
 * nothing required, the world is drawn one to one.
 */
export const viewport = {
  required: null,
  get scale() {
    const { required } = this
    return required ? Math.min(canvas2d.width / required.width, canvas2d.height / required.height) : 1
  },
  get width() {
    return canvas2d.width / this.scale
  },
  get height() {
    return canvas2d.height / this.scale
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
