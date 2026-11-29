import BodySprite from '/core/actor/BodySprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { germanTrenchArt, chetnikTrenchArt } from './frontStandingArt.js'
import atlasFrame, { sampleArtClip } from '/core/actor/atlasFrame.js'

/** The atlas of each army's soldier seen from the front, in the standard clips. */
const arts = { nemci: germanTrenchArt, cetnici: chetnikTrenchArt }
/** Seconds after a hit that he shows it. */
const hitShown = .34
/** Seconds of the muzzle flash at each shot of his burst. */
const flashShown = .055

/**
 * How a soldier of the `faction` army ('nemci' or 'cetnici') looks and sounds, seen from the front, at `scale` of his
 * picture, the farther row smaller, from one atlas of standard clips: at ease, walking across, firing his burst with
 * its sound, hit, and fallen where he falls. In a trench, the upper part of the same figure rises behind the separate
 * scenery to fire and sinks into it when he falls.
 */
export default class TrenchSoldierSprite extends BodySprite {
  constructor(body, { faction = 'nemci', scale = 1, projection, camera, inTrench = false }) {
    const art = arts[faction]
    super(body, art.src, { projection, camera, scale,
      width: (inTrench ? 68 : art.width) * scale, height: (inTrench ? art.cover.height : art.height) * scale })
    Object.assign(this, { art, faction, scale, inTrench })
    this.fit()
    this.animationTime = 0
    /** Metres walked, so the steps keep pace with the body instead of a clock. */
    this.walked = 0
    this.previousX = body.x
    this.walkDirection = body.forward
    this.hitsSeen = body.hitsTaken
    this.sinceHit = Infinity
    this.burstSound = new Sound('rafal.mp3', { loop: true, profile: 'rifle', spatial: { getPosition: () => this.position } })
    this.sounds.push(this.burstSound)
  }

  onload() {
    this.fit()
  }

  fit() {
    const { x, y } = this.projection.point(this.body)
    this.setPosition(x, this.inTrench ? y - 24 * this.scale : y)
    this.alive = this.body.alive
  }

  update(dt) {
    super.update(dt)
    this.animationTime += dt
    const distance = this.body.x - this.previousX
    if (this.body.state === 'move') {
      this.walked += Math.abs(distance)
      if (distance) this.walkDirection = Math.sign(distance)
    }
    this.previousX = this.body.x
    this.sinceHit = this.body.hitsTaken > this.hitsSeen ? 0 : this.sinceHit + dt
    this.hitsSeen = this.body.hitsTaken
    this.burstSound.setPlaying(this.body.state === 'attack')
  }

  /** The clip and its time for what the body does now. */
  get animation() {
    const { body, art } = this
    const { state, stateTime } = body
    if (body.dead) return { name: this.inTrench ? 'hit' : 'dead', time: stateTime }
    if (this.sinceHit < hitShown) return { name: 'hit', time: this.sinceHit }
    if (state === 'move') {
      const name = this.walkDirection < 0 ? 'walkLeft' : 'walkRight'
      return { name, time: this.walked / art.stride * .72 }
    }
    if (state === 'aim') return { name: 'attack', time: 0 }
    if (state === 'attack') return { name: 'attack', time: stateTime % body.shotInterval }
    return { name: 'idle', time: this.animationTime }
  }

  render(ctx) {
    if (!this.shown || !this.image.naturalWidth) return
    const { body, scale, art } = this
    const { state, stateTime } = body
    if (this.inTrench && (state === 'idle' || body.dead && stateTime >= frontSoldier.fallTime)) return
    const { name, time } = this.animation
    const { width, height, gutter, anchor, clips, muzzle, cover } = art
    const frame = sampleArtClip(clips[name], time)
    const [sx, sy] = atlasFrame(width, height, frame.frame, frame.row, gutter)
    const top = this.inTrench ? cover.top : 0
    const sink = this.inTrench && body.dead ? Math.min(cover.height, stateTime / frontSoldier.fallTime * cover.height) : 0
    const drawnHeight = this.inTrench ? cover.height - sink : height
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.translate(this.x, this.y)
    // a still picture at ease breathes a little; drawn breathing needs none
    const still = name === 'idle' && clips.idle.ms.length === 1 && !this.inTrench
    const breath = still ? .005 * (1 - Math.cos(this.animationTime * 2 * Math.PI / 2.8)) : 0
    ctx.scale(scale, scale * (1 + breath))
    const dy = this.inTrench ? -cover.height / 2 + sink : -anchor.y
    ctx.drawImage(this.image, sx, sy + top, width, drawnHeight, -anchor.x, dy, width, drawnHeight)
    if (state === 'attack' && name === 'attack' && time < flashShown) {
      ctx.fillStyle = '#ffe5a0'
      ctx.fillRect(muzzle[0] - anchor.x - 2, dy + muzzle[1] - top - 2, 4, 4)
    }
    ctx.restore()
  }
}
