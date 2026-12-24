/** The arrow's half width and height in the world's pixels, how far below the top of the screen its tip is, and its outline. */
const arrow = { half: 11, height: 16, margin: 4, outline: 2 }

/**
 * An arrow at the top edge of the screen under each shell flying above it, as artillery games on small screens show
 * what leaves the view: the player sees where his high shot is and where it will come down. Drawn over everything.
 */
export default class ShellMarkers {
  constructor({ shells, projection }) {
    Object.assign(this, { shells, projection })
    this.layer = -Infinity
  }

  /** Where on the screen's top edge an arrow stands: under each shell in flight above it. */
  get places() {
    return this.shells().filter(shell => shell.active).map(shell => this.projection.point(shell))
      .filter(({ y }) => y < 0).map(({ x }) => x)
  }

  render(ctx, camera) {
    const top = camera.y + arrow.margin
    for (const x of this.places) {
      ctx.beginPath()
      ctx.moveTo(x, top)
      ctx.lineTo(x + arrow.half, top + arrow.height)
      ctx.lineTo(x - arrow.half, top + arrow.height)
      ctx.closePath()
      ctx.fillStyle = 'white'
      ctx.strokeStyle = 'black'
      ctx.lineWidth = arrow.outline
      ctx.fill()
      ctx.stroke()
    }
  }
}
