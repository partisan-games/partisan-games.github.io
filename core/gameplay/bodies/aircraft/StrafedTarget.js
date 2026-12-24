/**
 * What a plane strafes on the ground, as a train or a column: the box it takes in the world, which its scene sets
 * each frame by `place`, standing while any of the `men`, bodies on it, lives. Of the rounds that strike it a `share`
 * hits a living man, chosen by `random`, as a burst along it does.
 */
export default class StrafedTarget {
  constructor({ men, share, random = Math.random }) {
    Object.assign(this, { men, share, random })
    this.x = this.y = this.z = 0
    this.size = { length: 0, height: 0, width: 0 }
    this.hitsTaken = 0
  }

  place({ x, y, z, size }) {
    Object.assign(this, { x, y, z, size })
  }

  get alive() {
    return this.men.some(man => man.alive)
  }

  get dead() {
    return !this.alive
  }

  takeHit(damage, source) {
    this.hitsTaken++
    if (this.random() >= this.share) return false
    const living = this.men.filter(man => man.alive)
    return living[Math.floor(this.random() * living.length)]?.takeHit(damage, source) ?? false
  }
}
