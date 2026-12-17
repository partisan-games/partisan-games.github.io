import { randomInRange } from '/core/utils/random.js'
import Pokretno from './Pokretno.js'

export default class Cloud2D extends Pokretno {
  constructor(thrust) {
    super('game-ready/scenery/cloud-trieste-1.webp', { thrust, scale: .75 })
  }

  postaviBrzinu() {
    this.dy = randomInRange(this.thrust * .75, this.thrust * 1.25)
    this.dx = Math.random() * 10 - 5
  }
}
