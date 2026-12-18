/** The arrow's height and head in the world's pixels, how far above the mortar its middle is, and how see-through it is. */
const arrow = { height: 44, head: 9, above: 64, outline: 2, alpha: .7 }

/**
 * A see-through arrow up and down over the player's mortar, with a dot for the finger in its middle, that tells a
 * touch screen's player how to aim and fire until the first time he does it. `piece()` is the mortar it stands over,
 * or null while there is nothing to tell. Drawn over everything.
 */
export default class AimHint {
  constructor({ piece, projection }) {
    Object.assign(this, { piece, projection })
    this.layer = -Infinity
  }

  render(ctx) {
    const piece = this.piece()
    if (!piece) return
    const { x, y } = this.projection.point(piece)
    const middle = y - arrow.above, half = arrow.height / 2
    ctx.save()
    ctx.globalAlpha = arrow.alpha
    ctx.beginPath()
    for (const way of [-1, 1]) {
      const tip = middle + way * half
      ctx.moveTo(x, middle)
      ctx.lineTo(x, tip)
      ctx.moveTo(x - arrow.head, tip - way * arrow.head)
      ctx.lineTo(x, tip)
      ctx.lineTo(x + arrow.head, tip - way * arrow.head)
    }
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.strokeStyle = 'black'
    ctx.lineWidth = 4 + 2 * arrow.outline
    ctx.stroke()
    ctx.strokeStyle = 'white'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, middle, 6, 0, 2 * Math.PI)
    ctx.fillStyle = 'white'
    ctx.fill()
    ctx.lineWidth = arrow.outline
    ctx.strokeStyle = 'black'
    ctx.stroke()
    ctx.restore()
  }
}
