import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import { viewport } from '/core/io/canvas2d.js'
/** Px per second a power-up falls, slower than the sea, and its size. */
export const powerUp = { fallSpeed: 100, scale: .5 }

/** A formation shot down to the last plane leaves one of these, in this order, round and round. */
export const order = ['fire', 'life', 'bomb', 'life']
const images = { fire: 'items/municija.png', bomb: 'items/bomba.png', life: 'items/zdravlje.png' }

/** A power-up that slowly falls down the screen until a pilot picks it up or it is past the bottom. */
export class PowerUp extends GameObject2D {
  constructor(kind, { x, y }) {
    super(images[kind], { scale: powerUp.scale, shadow: true })
    this.kind = kind
    this.setPosition(x, y)
    this.dy = powerUp.fallSpeed
  }

  get gone() {
    return this.y > viewport.height + this.height
  }
}

/** Drops the power-ups in their order, gives a living pilot the ones his plane touches and takes out the ones that are gone. */
export default class PowerUps {
  constructor({ scene }) {
    this.scene = scene
    this.items = []
    this.dropped = 0
  }

  drop(position) {
    const item = new PowerUp(order[this.dropped++ % order.length], position)
    this.items.push(item)
    this.scene.add(item)
  }

  update() {
    const picked = this.items.map(item => ({ item, pilot: this.scene.pilotAt(item) })).filter(({ pilot }) => pilot)
    picked.forEach(({ item, pilot }) => this.scene.powerUp(item.kind, pilot.body))

    const done = this.items.filter(item => picked.some(taken => taken.item === item) || item.gone)
    if (!done.length) return
    this.scene.remove(...done)
    this.items = this.items.filter(item => !done.includes(item))
  }
}
