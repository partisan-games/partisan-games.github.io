import StandingSprite from '/core/actor/StandingSprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import ustanakArt, { italianRiflemanViews, italianRiflemanHits } from '/core/actor/ustanakArt.js'
import ArtClip from '/core/actor/ArtClip.js'
import { partisanMovement, italianMovement } from '/core/actor/actionArt.js'
import spriteArt from '/core/actor/spriteArt.js'

const flash = spriteArt['muzzle-flash']
const flashArt = { src: flash.src, ...flash.frame, anchor: flash.anchor,
  clips: { fire: { ms: [26, 26, 24, 24] } } }

/** How a skirmisher looks and sounds: kneeling with his rifle, and each shot played once with its bang. */
export default class SkirmisherSprite extends StandingSprite {
  constructor(body, { projection, camera, italian = false, view = 'side' }) {
    super(body, italian ? italianRiflemanViews[view] : ustanakArt.rifleman,
      { projection, camera, hitArt: italian ? italianRiflemanHits[view] : partisanMovement })
    this.front = italian && view === 'front'
    this.shotSound = new Sound('rifle.mp3', { volume: .25, profile: 'rifle', spatial: { getPosition: () => this.position } })
    this.sounds.push(this.shotSound)
    this.shotsSeen = body.shotsFired
    this.sinceShot = Infinity
    if (italian) {
      this.flashArt = new ArtClip(flashArt)
      this.walkArt = new ArtClip(italianMovement)
      this.children.push(this.flashArt, this.walkArt)
    } else {
      this.movementArt = new ArtClip(partisanMovement)
      this.children.push(this.movementArt)
    }
    this.walked = 0
  }

  update(dt) {
    super.update(dt)
    const { body } = this
    if (body.state === 'move') this.walked += Math.abs(body.vx) * dt
    this.sinceShot += dt
    if (body.shotsFired > this.shotsSeen) {
      this.sinceShot = 0
      this.shotSound.play()
    }
    this.shotsSeen = body.shotsFired
    const firing = !body.dead && this.sinceShot < this.art.durations.attack
    this.clip = body.dead && !this.movementArt ? 'dead' : firing ? 'attack' : 'idle'
    this.clipTime = firing ? this.sinceShot : body.stateTime
    if (this.walkArt)
      if (!body.dead) this.standProgress = body.standing ? 1 : body.state === 'standUp' ? Math.min(1, body.stateTime / body.kind.kneel.rise)
        : body.state === 'kneel' ? Math.max(0, 1 - body.stateTime / body.kind.kneel.rise) : 0
      else if (body.fellStanding) this.clipTime = Math.max(0, body.stateTime - body.kind.kneel.rise * (this.standProgress ?? 1))

    this.loop = this.clip === 'idle'
  }

  render(ctx) {
    if (!this.shown) return
    if (this.walkArt && this.renderItalianMovement(ctx)) return
    if (this.renderHit(ctx)) return
    if (this.flashArt) {
      super.render(ctx)
      if (this.clip === 'attack' && this.sinceShot < this.flashArt.seconds('fire')) {
        const { width, height, muzzle, baseline } = this.art
        this.flashArt.draw(ctx, { name: 'fire', time: this.sinceShot, flip: this.flipY,
          x: this.x + this.flipY * (muzzle.x / width - .5) * this.width,
          y: this.y + (.5 - baseline + muzzle.y / height) * this.height,
          scaleX: (this.front ? .1 : .45) * this.width / 88 })
      }
      return
    }
    const { body } = this
    let name = this.clip, time = this.clipTime, reverse = false
    if (body.dead) name = body.fellStanding ? 'deadStanding' : 'dead'
    else if (body.state === 'standUp') {
      name = 'standUp'
      time = body.stateTime
    } else if (body.state === 'kneel') {
      name = 'standUp'
      time = body.stateTime
      reverse = true
    } else if (body.state === 'move') {
      name = 'walk'
      time = this.walked / partisanMovement.stride * this.movementArt.seconds('walk')
    }
    this.movementArt.draw(ctx, {
      name, time, reverse, x: this.x, y: this.y + this.height / 2,
      scaleX: this.width / 200, scaleY: this.height / 200, flip: this.flipY,
    })
  }

  /** Both postures use the same scale and foot anchor as their normal actions. */
  renderHit(ctx) {
    if (!this.movementArt) return super.renderHit(ctx)
    if (this.body.dead || this.hitReaction.elapsed >= this.movementArt.seconds('hit')) return false
    return this.movementArt.draw(ctx, {
      name: this.body.standing ? 'hitStanding' : 'hit', time: this.hitReaction.elapsed,
      x: this.x, y: this.y + this.height / 2,
      scaleX: this.width / 200, scaleY: this.height / 200, flip: this.flipY,
    })
  }

  /** The walk shares the original feet and scale; a standing casualty lowers before the existing fall. */
  renderItalianMovement(ctx) {
    const { body, walkArt } = this
    let name = 'standUp', time = body.stateTime, reverse = false
    if (body.dead) {
      const lowerTime = body.kind.kneel.rise * (this.standProgress ?? 1)
      if (!body.fellStanding || time >= lowerTime) return false
      time += body.kind.kneel.rise - lowerTime
      reverse = true
    } else if (body.state === 'move') {
      name = 'walk'
      time = this.walked / walkArt.art.stride * walkArt.seconds('walk')
    } else if (body.state === 'kneel') reverse = true
    else if (body.state !== 'standUp') return false
    const hitTime = this.hitReaction?.elapsed ?? Infinity
    const flinch = !body.dead && hitTime < .32 ? Math.sin(hitTime / .32 * Math.PI) * this.width * .018 : 0
    return walkArt.draw(ctx, { name, time, reverse,
      x: this.x - this.flipY * flinch, y: this.y + this.height / 2,
      scaleX: this.width / walkArt.art.width, scaleY: this.height / walkArt.art.height, flip: this.flipY,
    })
  }
}
