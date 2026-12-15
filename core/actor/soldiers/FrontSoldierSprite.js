import BodySprite from '../BodySprite.js'
import ArtClip from '../ArtClip.js'
import Sound from '/core/io/audio/SoundSource.js'
import { assets } from '/config.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import frontAnimation from './frontAnimation.js'

/** Seconds the muzzle flash shows at each shot. */
const flashShown = .06
/** The share of the flash picture's size it is drawn at, beside the figure's scale. */
const flashSize = .65

/**
 * How a soldier seen from the front looks and sounds, from his atlas `art` of standard clips (`idle`, `walkLeft`,
 * `walkRight`, `attack`, `hit`, `dead`), the same in every game of that view: at ease, walking across as far as he
 * goes, firing with a flash at his muzzle and his `art.sound`, once each `art.shotsPerSound` shots (one by default) or,
 * `art.soundLoops`, all the burst long,
 * hit, and fallen. A gun that fires in bursts shows them `art.burst` seconds of each shot (`burst` changes it). He is
 * drawn as tall as his body, or at `scale` of his picture where a game draws its rows smaller; in a trench
 * (`inTrench`) the upper part of the figure rises behind the separate scenery to fire and sinks into it when he falls.
 */
export default class FrontSoldierSprite extends BodySprite {
  constructor(body, { art, scale, projection, camera, inTrench = false, burst = art.burst } = {}) {
    super(body, art.src, { projection, camera })
    Object.assign(this, { art, drawScale: scale, inTrench, burst })
    this.fit()
    this.clip = new ArtClip(art)
    this.children.push(this.clip)
    this.flash = new Image()
    this.flash.src = assets.images + 'pucanje.png'
    this.shotSound = new Sound(art.sound, { loop: Boolean(art.soundLoops), profile: 'rifle', volume: art.soundVolume ?? 1,
      spatial: { getPosition: () => this.position } })
    this.sounds.push(this.shotSound)
    this.shotsSeen = body.shotsFired
    this.hitsSeen = body.hitsTaken
    this.shotTime = this.hitTime = Infinity
    /** Metres walked, so the feet step as far as the body goes instead of sliding at another pace. */
    this.walked = 0
    this.previousX = body.x
  }

  /** In a trench he fills its opening, its scenery a little below him; outside he is as big as his body. */
  fit() {
    super.fit()
    if (!this.inTrench || !this.art) return
    const scale = this.drawScale ?? 1
    this.width = 68 * scale
    this.height = this.art.cover.height * scale
    this.y -= 24 * scale
  }

  /** How many screen pixels each pixel of his picture takes. */
  get scale() {
    return this.drawScale ?? this.height / this.art.standingPixels
  }

  update(dt) {
    super.update(dt)
    const { body } = this
    if (body.state === 'move') this.walked += Math.abs(body.x - this.previousX)
    this.previousX = body.x
    const shot = body.alive && body.shotsFired > this.shotsSeen
    if (this.art.soundLoops) this.shotSound.setPlaying(body.alive && body.state === 'attack')
    // a burst's recording holds several reports
    else if (shot && (body.shotsFired - 1) % (this.art.shotsPerSound ?? 1) === 0) this.shotSound.play()
    this.shotTime = shot ? 0 : this.shotTime + dt
    this.hitTime = body.dead ? Infinity : body.hitsTaken > this.hitsSeen ? 0 : this.hitTime + dt
    this.shotsSeen = body.shotsFired
    this.hitsSeen = body.hitsTaken
  }

  /** The steps across the way he goes, or faces before he sets off; one drawn coming on serves both ways. */
  get walkName() {
    const { clips } = this.art
    if (!clips.walkLeft) return clips.walk ? 'walk' : 'run'
    return (this.body.vx || this.body.forward) < 0 ? 'walkLeft' : 'walkRight'
  }

  /** The clip and its time for what the body does now; in a trench he sinks out of sight hit instead of falling. */
  get animation() {
    const { body, art, hitTime, walkName, walked, burst } = this
    const animation = frontAnimation(body, art, { hitTime, walkName, walked, burst })
    return this.inTrench && body.dead ? { ...animation, name: 'hit' } : animation
  }

  /** How tall the part of him that can be hit is: some figures stand lower at ease than when they fire. */
  get targetHeight() {
    const { targetPixels, standingPixels } = this.art
    return targetPixels ? this.height * targetPixels[this.body.state === 'attack' ? 'attack' : 'idle'] / standingPixels
      : this.height
  }

  /** Whether his fall leaves him lying, as a figure with a fall drawn does. */
  get leavesBody() {
    return Boolean(this.art.clips.dead)
  }

  render(ctx) {
    if (!this.shown) return
    const { body, art, scale } = this
    if (this.inTrench && (body.state === 'idle' || body.dead && body.stateTime >= frontSoldier.fallTime)) return
    const { name, time } = this.animation
    if (!art.clips[name]) return
    const drawn = this.inTrench ? this.renderInTrench(ctx, name, time)
      : this.clip.draw(ctx, { name, time, x: this.x, y: this.y + this.height / 2, scaleX: scale })
    const flashTime = art.burstShotInterval ? time % art.burstShotInterval : this.shotTime
    // aiming shows the first frame of firing, without a flash
    if (!drawn || body.state !== 'attack' || name !== 'attack' || flashTime >= flashShown || !this.flash.naturalWidth) return
    const { anchor, attackMuzzles, muzzle: level } = art
    const muzzle = attackMuzzles ? attackMuzzles[this.clip.sample(name, time).frame] : level
    const feet = this.inTrench ? this.y - art.cover.height / 2 * scale + (anchor.y - art.cover.top) * scale
      : this.y + this.height / 2
    const effectScale = scale * art.standingPixels / (art.effectStandingPixels ?? art.standingPixels)
    const width = this.flash.naturalWidth * effectScale * flashSize
    const height = this.flash.naturalHeight * effectScale * flashSize
    ctx.drawImage(this.flash, this.x + (muzzle[0] - anchor.x) * scale - width / 2,
      feet + (muzzle[1] - anchor.y) * scale - height / 2, width, height)
  }

  /** The upper part of his figure, from `art.cover.top` down, above the trench's lip, sinking behind it as he falls. */
  renderInTrench(ctx, name, time) {
    const { body, art, scale } = this
    const { cover } = art
    const sink = body.dead ? Math.min(cover.height, body.stateTime / frontSoldier.fallTime * cover.height) : 0
    ctx.save()
    ctx.beginPath()
    ctx.rect(this.x - art.width / 2 * scale, this.y - cover.height / 2 * scale, art.width * scale, cover.height * scale)
    ctx.clip()
    const feet = this.y - cover.height / 2 * scale + (art.anchor.y - cover.top + sink) * scale
    const drawn = this.clip.draw(ctx, { name, time, x: this.x, y: feet, scaleX: scale })
    ctx.restore()
    return drawn
  }
}
