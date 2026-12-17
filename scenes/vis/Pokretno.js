import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import { viewport } from '/core/io/canvas2d.js'

export default class Pokretno extends GameObject2D {
  constructor(src, { thrust, faktorY = .5, ...rest }) {
    super(src, { ...rest })
    this.thrust = thrust
    this.faktorY = faktorY
    this.reset()
  }

  postaviBrzinu() {
    this.dy = this.thrust
    this.dx = 0
  }

  postaviPolozaj() {
    const x = Math.random() * viewport.width
    this.setPosition(x, -viewport.height * Math.random() * this.faktorY)
  }

  reset() {
    this.postaviBrzinu()
    this.postaviPolozaj()
  }

  checkBounds() {
    if (this.y > viewport.height + this.height) this.reset()
  }
}
