import BodySprite from '/core/actor/BodySprite.js'
import FallingBlood from '/core/actor/effects/FallingBlood.js'
import GrenadeSprite from '/core/actor/projectiles/GrenadeSprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import { assets } from '/config.js'
import { grenadeThrow } from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import atlasFrame from '/core/actor/atlasFrame.js'

/** The atlas: its rows, with their frames and seconds; how long it keeps walking after a stop, and its stride. */
const clips = { idle: { row: 0, frames: 4, seconds: .6 }, walk: { row: 1, frames: 8, seconds: .8 },
  dead: { row: 0, frames: 4, columns: [4, 5, 6, 7], seconds: .6 } }
const columns = 8
const throwFrames = [.1, .1, .1, .1, .08, .1, .1, .12]
export const grenadierArt = { view: 'side', src: 'game-ready/vojnici/bombas-original-dorada.webp', clips, columns,
  width: 256, height: 256, gutter: 4, anchor: { x: 128, y: 128 },
  referenceSize: [165, 180], standingPixels: 180,
  releaseHand: { x: 165.5, y: 45.5 },
  throw: { view: 'side', src: 'game-ready/vojnici/bombas-original-dorada.webp', row: 2 },
}
export const grenadier2Art = { ...grenadierArt, src: 'game-ready/vojnici/bombas-2-sprites.webp',
  throw: { view: 'side', src: 'game-ready/vojnici/bombas-2-sprites.webp', row: 2 },
}

/** The seconds the throw's frames are drawn for, which play faster or slower to last as long as his throw. */
const throwArtSeconds = throwFrames.reduce((sum, length) => sum + length)

/** The frame of the throw `seconds` into his throw; the last one holds. */
function throwFrame(seconds) {
  const drawn = seconds * throwArtSeconds / grenadeThrow.duration
  let end = 0
  for (const [frame, length] of throwFrames.entries()) {
    end += length
    if (drawn < end) return frame
  }
  return throwFrames.length - 1
}
const slowDown = .15
/** Pixels between two footsteps, and the speed in metres a second at which the walk plays at its own pace. */
const step = { every: 35, pace: 4 }

/**
 * How a grenadier looks and sounds from above: standing, walking at the pace he moves, his footsteps, throwing his
 * grenade the way he faces and the grenade itself, the blood and the thud of a hit, and his fall. It only reads the
 * body.
 */
export default class GrenadierSprite extends BodySprite {
  constructor(body, { projection, camera, art = grenadierArt }) {
    super(body, art.src, { projection, camera, z: -1, hitReaction: false })
    this.art = art
    this.stepSound = new Sound('footstep-gravel-01.mp3', { variants: ['footstep-gravel-02.mp3', 'footstep-gravel-03.mp3', 'footstep-gravel-04.mp3'],
      profile: 'footstep', spatial: { getPosition: () => this.position } })
    this.hitSound = new Sound('body-impact-01.mp3', { profile: 'impact', spatial: { getPosition: () => this.position } })
    this.throwSound = new Sound('grenade-throw.mp3', { volume: .65, profile: 'footstep', spatial: { getPosition: () => this.position } })
    this.sounds.push(this.stepSound, this.hitSound, this.throwSound)
    this.throwsSeen = body.shotsFired
    this.blood = new FallingBlood({ fallTime: art.clips.dead.seconds })
    this.throwImage = new Image()
    this.throwImage.src = assets.images + art.throw.src
    this.children.push(this.blood, new GrenadeSprite(body.grenade, { projection, camera }))
    this.clip = 'idle'
    this.clipTime = 0
    this.stops = 0
    this.walked = 0
    this.seenAlive = body.alive
    this.hitsSeen = body.hitsTaken
    this.sinceHit = Infinity
  }

  /** It stands upright on the screen, as seen from above, whatever way it heads. */
  fit() {
    super.fit()
    this.height = this.projection.length(this.body.size.width)
    this.angle = 0
    this.flipY = 1
  }

  update(dt) {
    const { clips } = this.art
    const before = { x: this.x, y: this.y }
    super.update(dt)
    const { body } = this
    const hit = body.hitsTaken > this.hitsSeen
    this.sinceHit = hit ? 0 : this.sinceHit + dt
    this.hitsSeen = body.hitsTaken
    if (hit && body.alive) this.hitSound.play()
    if (body.shotsFired > this.throwsSeen) this.throwSound.play()
    this.throwsSeen = body.shotsFired
    if (this.seenAlive && body.dead) {
      this.hitSound.play()
      this.blood.start({ x: this.x + 5, y: this.y - 10, groundY: this.y + this.height / 2,
        groundX: this.x + body.forward * this.width * .2,
        width: this.width, height: this.height })
      this.clip = 'dead'
      this.clipTime = 0
    }
    this.seenAlive = body.alive
    if (body.dead) {
      // a large step must still reach and hold the fallen pose
      this.clipTime = Math.min(this.clipTime + dt, clips.dead.seconds)
      return
    }
    if (dt > 0) {
      this.walked += Math.hypot(this.x - before.x, this.y - before.y)
      if (this.walked >= step.every) {
        this.walked %= step.every
        this.stepSound.play()
      }
    }
    if (body.state === 'attack') {
      this.clip = 'throw'
      return
    }
    const speed = Math.hypot(body.vx, body.vz)
    const moving = speed > .125
    this.stops = moving ? slowDown : Math.max(0, this.stops - dt)
    const walking = moving || this.stops > 0
    const clip = walking ? 'walk' : 'idle'
    if (clip !== this.clip) this.clipTime = 0
    this.clip = clip
    const pace = walking ? speed / step.pace * (moving ? 1 : this.stops / slowDown) : 1
    this.clipTime += dt * pace
  }

  /** The frame of `clip` it shows now, in its atlas: the image and the source rectangle. */
  get frame() {
    const { width, height, gutter, clips, throw: throwing } = this.art
    if (this.clip === 'throw') {
      const [x, y] = atlasFrame(width, height, throwFrame(this.body.stateTime), throwing.row, gutter)
      return { image: this.throwImage, x, y, width, height }
    }
    const clip = clips[this.clip]
    const time = this.clip === 'dead' ? this.clipTime : this.clipTime % clip.seconds
    const frame = Math.min(clip.frames - 1, Math.floor(time / clip.seconds * clip.frames))
    const [x, y] = atlasFrame(width, height, clip.columns?.[frame] ?? frame, clip.row, gutter)
    return { image: this.image, x, y, width, height }
  }

  render(ctx) {
    if (!this.shown || !this.image.naturalWidth) return
    const { image, x, y, width, height } = this.frame
    if (!image.naturalWidth) return
    ctx.save()
    const recoil = this.body.alive && this.sinceHit < .32 ? Math.sin(Math.PI * this.sinceHit / .32) * 2 : 0
    ctx.translate(this.x - this.body.forward * recoil, this.y)
    // drawn facing right, he is mirrored whole to face left, the way he walks and throws
    ctx.scale(this.body.forward, 1)
    const { anchor, referenceSize: [rw, rh] } = this.art
    const sx = this.width / rw, sy = this.height / rh
    if (this.art.gutter) ctx.imageSmoothingEnabled = false
    ctx.drawImage(image, x, y, width, height, -anchor.x * sx, -anchor.y * sy, width * sx, height * sy)
    ctx.restore()
  }
}
