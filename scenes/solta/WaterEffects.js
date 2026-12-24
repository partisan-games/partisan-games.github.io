import { ctx, viewport } from '/core/io/canvas2d.js'
import Sound from '/core/io/audio/SoundSource.js'
import WaterSplash from '/core/actor/effects/WaterSplash.js'
import BoatWake from '/core/actor/effects/BoatWake.js'

/**
 * Bounded world-space effects; rendering never advances their lifetime. The boats leave a wake; a hit on the water
 * splashes, drawn `splashWidth` pixels wide; one on the bank kicks up earth.
 */
export default class WaterEffects {
  constructor({ session, viewLeft, splashWidth, gameAssets }) {
    this.session = session
    const spatial = { getPosition: () => this.hitPoint }
    this.metalSound = new Sound('metal-impact.mp3', { volume: .4, profile: 'impact', spatial })
    this.groundSound = new Sound('body-impact-01.mp3', { volume: .4, profile: 'impact', spatial })
    this.sounds = [this.metalSound, this.groundSound]
    this.viewLeft = viewLeft
    this.wake = new BoatWake({ viewLeft })
    this.hits = Array.from({ length: 24 }, () => ({ life: 0 }))
    this.splashes = Array.from({ length: 24 }, () => new WaterSplash({ width: splashWidth, gameAssets }))
    this.hitIndex = this.splashIndex = 0
    this.drawables = [
      { position: { z: .75 }, render: () => this.wake.render() },
      { position: { z: -2 }, render: () => this.renderHits() },
    ]
  }

  update(dt) {
    if (this.session.state !== 'running') return
    this.wake.update(dt)
    for (const effect of this.hits) effect.life = Math.max(0, effect.life - dt)
    for (const splash of this.splashes) splash.update(dt)
  }

  trail(boat, before, dt) {
    this.wake.trail(boat, before, dt)
  }

  hit(x, y, onWater) {
    this.hitPoint = { x, y }
    ;(onWater ? this.metalSound : this.groundSound).play()
    if (onWater) return this.splashes[this.splashIndex++ % this.splashes.length].start(x, y)
    const hit = this.hits[this.hitIndex++ % this.hits.length]
    Object.assign(hit, { x, y, life: .35 })
  }

  visible(x, margin = 50) {
    return x >= this.viewLeft() - margin && x <= this.viewLeft() + viewport.width + margin
  }

  renderHits() {
    for (const splash of this.splashes) if (this.visible(splash.x)) splash.render()
    ctx.save()
    for (const hit of this.hits) {
      if (!hit.life || !this.visible(hit.x)) continue
      const progress = 1 - hit.life / .35
      ctx.globalAlpha = 1 - progress
      ctx.strokeStyle = '#f6cd83'
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * 2 / 5
        const radius = 3 + progress * 12
        ctx.moveTo(hit.x + Math.cos(angle) * radius, hit.y + Math.sin(angle) * radius)
        ctx.lineTo(hit.x + Math.cos(angle) * (radius + 4), hit.y + Math.sin(angle) * (radius + 4))
      }
      ctx.stroke()
    }
    ctx.restore()
  }
}
