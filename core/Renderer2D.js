import { origins } from './constants.js'
import { bodyImage } from './actor/sprites/wreckView.js'
import Body from './gameplay/bodies/Body.js'
import filteredImage from './io/filteredImage.js'

/** How far back a drawn thing stands, its layer or its z; one with neither stands at 0. */
const depth = item => item.layer ?? item.position?.z ?? 0

const poravnajNiz = niz => niz.flatMap(predmet =>
  [predmet, ...(predmet.children ? poravnajNiz(predmet.children) : [])]
)

export default class Renderer2D {
  constructor({ canvas }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.cameraX = this.cameraY = 0
  }

  /** Clears the `width` by `height` the screen shows, in the units it is drawn in. */
  clear({ background, backgroundColor, width = this.canvas.width, height = this.canvas.height } = {}) {
    if (background)
      background.render()
    else if (backgroundColor) {
      this.ctx.fillStyle = backgroundColor
      this.ctx.fillRect(0, 0, width, height)
    } else
      this.ctx.clearRect(0, 0, width, height)
  }

  drawShape(predmet) {
    this.ctx.fillStyle = 'black'
    if (predmet.origin === origins.center)
      this.ctx.fillRect(-predmet.width / 2, -predmet.height / 2, predmet.width, predmet.height)
    else if (predmet.origin === origins.topLeft)
      this.ctx.fillRect(0, 0, predmet.width, predmet.height)
    else if (predmet.origin === origins.bottomRight)
      this.ctx.fillRect(-predmet.width, -predmet.height, predmet.width, predmet.height)
  }

  drawFrame(predmet) {
    const image = filteredImage(bodyImage(predmet), predmet.imageFilter)
    if (predmet.origin === origins.center)
      this.ctx.drawImage(image, -predmet.width / 2, -predmet.height / 2, predmet.width, predmet.height)
    else if (predmet.origin === origins.topLeft)
      this.ctx.drawImage(image, 0, 0, predmet.width, predmet.height)
    else if (predmet.origin === origins.bottomRight)
      this.ctx.drawImage(image, -predmet.width, -predmet.height, predmet.width, predmet.height)
  }

  addShadow(predmet) {
    if (predmet.shadow) {
      this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
      this.ctx.shadowOffsetX = 10
      this.ctx.shadowOffsetY = 10
    }
  }

  drawObject(predmet) {
    if (!predmet.shown) return

    this.ctx.save()
    this.addShadow(predmet)
    this.ctx.translate(predmet.x, predmet.y)
    this.ctx.rotate(predmet.angle)
    this.ctx.scale(predmet.flipY, predmet.flipX)
    this.ctx.scale(predmet.scaleX, predmet.scaleY)

    if (!predmet.image || predmet.debug)
      this.drawShape(predmet)
    else
      this.drawFrame(predmet)

    this.ctx.restore()
    if (predmet.burning) predmet.flame.render(predmet.smoky)
  }

  /** Views receive the visible size in drawing units; a standalone renderer defaults to canvas pixels. */
  drawObjects(children, { width = this.canvas.width, height = this.canvas.height } = {}) {
    this.ctx.save()
    this.ctx.translate(-this.cameraX, -this.cameraY)

    // a view draws itself with the context and the camera; a body has nothing to draw
    const camera = { x: this.cameraX, y: this.cameraY, width, height }
    // what draws nothing of its own, as a helper that keeps a view's flashes, has no depth and would break the order
    poravnajNiz(children)
      .filter(predmet => !(predmet instanceof Body) && (predmet.render || predmet.image || 'shown' in predmet))
      .sort((a, b) => depth(b) - depth(a))
      .forEach(predmet => predmet.render ? predmet.render(this.ctx, camera) : this.drawObject(predmet))

    this.ctx.restore()
  }
}
