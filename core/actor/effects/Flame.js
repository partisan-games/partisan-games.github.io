import { ctx } from '../../io/canvas2d.js'

/** Px per second a spark flies at most, its size in px, its life in seconds, and how many sparks come each second. */
export const flame = { speed: 120, size: 20, life: 1.25, perSecond: 200 }

const getFlameColor = (vreme, life) => {
  const red = 260 - vreme * 2
  const green = vreme * 2 + 50
  const blue = vreme * 2
  const opacity = (life - vreme) / life * 0.4
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`
}

const getSmokeColor = (vreme, life) => {
  const siva = 50
  const opacity = (life - vreme) / life * 0.3
  return `rgba(${siva}, ${siva}, ${siva}, ${opacity})`
}

class Spark {
  constructor(x, y, dx, dy) {
    this.reset(x, y, dx, dy)
  }

  reset(x, y, dx, dy) {
    this.x = x
    this.y = y
    this.dx = dx
    this.dy = dy
    this.vreme = 0
  }

  update(dt) {
    this.x += this.dx * dt
    this.y += this.dy * dt
    this.vreme += dt
  }

  /** Drawn with the `life` and `size` of the flame it came from. */
  render(withSmoke, { life, size }) {
    ctx.fillStyle = withSmoke ? getSmokeColor(this.vreme, life) : getFlameColor(this.vreme, life)
    ctx.beginPath()
    const radius = (life - this.vreme) / life * size / 2 + size / 2
    ctx.arc(this.x, this.y, radius, 0, 2 * Math.PI)
    ctx.fill()
  }
}

/** Sparks rise from its point, live `life` seconds and are `size` px: the usual `flame` ones unless a smoke needs its own. */
export default class Flame {
  constructor(x = 200, y = 200, { reuseParticles = false, life = flame.life, size = flame.size } = {}) {
    this.life = life
    this.size = size
    this.sparks = []
    this.freeParticles = reuseParticles ? [] : null
    this.x = x
    this.y = y
  }

  /** A new spark's px per second: upwards and to both sides. */
  velocity() {
    return { dx: (Math.random() * 2 * flame.speed - flame.speed) / 2, dy: 0 - Math.random() * 2 * flame.speed }
  }

  spawn(dt) {
    const cesticaPoKrugu = Math.round(flame.perSecond * dt)
    for (let i = 0; i < cesticaPoKrugu; i++) {
      const { dx, dy } = this.velocity()
      const particle = this.freeParticles?.pop()
      if (particle) particle.reset(this.x, this.y, dx, dy)
      this.sparks.push(particle || new Spark(this.x, this.y, dx, dy))
    }
  }

  update(dt) {
    this.spawn(dt)
    if (this.freeParticles) {
      let active = 0
      for (let i = 0; i < this.sparks.length; i++) {
        const particle = this.sparks[i]
        particle.update(dt)
        if (particle.vreme < this.life) this.sparks[active++] = particle
        else this.freeParticles.push(particle)
      }
      this.sparks.length = active
      return
    }
    this.sparks.forEach(iskra => iskra.update(dt))
    this.sparks = this.sparks.filter(iskra => iskra.vreme < this.life)
  }

  clear() {
    if (this.freeParticles)
      for (const particle of this.sparks) this.freeParticles.push(particle)

    this.sparks.length = 0
  }

  render(withSmoke = false) {
    if (!withSmoke) ctx.globalCompositeOperation = 'lighter'
    this.sparks.forEach(iskra => iskra.render(withSmoke, this))
    ctx.globalCompositeOperation = 'source-over'
  }
}
