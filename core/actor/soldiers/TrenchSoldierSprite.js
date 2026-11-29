import BodySprite from '/core/actor/BodySprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import { trench } from '/core/gameplay/bodies/soldiers/TrenchSoldier.js'
import standingArt, { germanTrenchArt, chetnikCoverArt } from './frontStandingArt.js'
import atlasFrame, { sampleArtClip } from '/core/actor/atlasFrame.js'

/** Seconds between two shots of the burst, as drawn. */
const { shotInterval } = trench
const frameCache = new Map()
/** Metres the full figure covers in one cycle of its four walking frames, about two steps of a 1.8 m man. */
const stride = 1.3

/**
 * How a soldier of the `faction` army ('nemci' or 'cetnici') looks and sounds, seen from the front, at
 * `scale` of his picture, the farther row smaller: rising and breathing as he aims, firing with recoil and the sound of
 * his burst, and collapsing. In a trench, one of three upper-body variants rises behind the separate scenery.
 * Outside, his full figure walks across the ground and stays where he falls.
 */
export default class TrenchSoldierSprite extends BodySprite {
  constructor(body, { faction = 'nemci', variant = 0, scale = 1, projection, camera, inTrench = false }) {
    super(body, faction === 'nemci' ? germanTrenchArt.src : `game-ready/vojnici/${faction}-spreda${inTrench ? '' : '-celo'}.webp`, { projection, camera, scale,
      width: (inTrench ? 68 : standingArt.width) * scale, height: (inTrench ? 76 : standingArt.height) * scale })
    Object.assign(this, { faction, variant, scale, inTrench })
    this.fit()
    this.idlePhase = Math.random() * Math.PI * 2
    this.animationTime = 0
    /** Metres walked, so the steps keep pace with the body instead of a clock. */
    this.walked = 0
    this.previousX = body.x
    this.walkDirection = body.forward
    this.hitsSeen = body.hitsTaken
    this.sinceHit = Infinity
    this.frames = inTrench ? frameCache.get(faction) : null
    this.burstSound = new Sound('rafal.mp3', { loop: true, profile: 'rifle', spatial: { getPosition: () => this.position } })
    this.sounds.push(this.burstSound)
  }

  /** The soldier owns only his atlas; loading it also prepares the padded poses before the scene starts. */
  onload() {
    if (this.faction !== 'nemci' && this.inTrench && !this.frames) {
      this.frames = frameCache.get(this.faction) ?? Array.from({ length: 4 }, (_, row) => Array.from({ length: 3 }, (_, column) => {
        const frame = document.createElement('canvas')
        frame.width = 68
        frame.height = 76
        const { width, height, gutter } = chetnikCoverArt
        frame.getContext('2d').drawImage(this.image, ...atlasFrame(width, height, column, row, gutter), 2, 2, width, height)
        return frame
      }))
      frameCache.set(this.faction, this.frames)
    }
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
    if (this.faction === 'nemci') {
      const distance = this.body.x - this.previousX
      if (this.body.state === 'move') {
        this.walked += Math.abs(distance)
        if (distance) this.walkDirection = Math.sign(distance)
      }
      this.previousX = this.body.x
      this.sinceHit = this.body.hitsTaken > this.hitsSeen ? 0 : this.sinceHit + dt
      this.hitsSeen = this.body.hitsTaken
    } else if (this.body.state === 'move') this.walked += Math.abs(this.body.vx) * dt
    this.burstSound.setPlaying(this.body.state === 'attack')
  }

  renderFigure(ctx, row, { x = 0, y = 0, angle = 0, alpha = 1 } = {}) {
    const { scale } = this
    ctx.save()
    ctx.globalAlpha *= alpha
    ctx.translate(this.x + x * scale, this.y + y * scale)
    ctx.rotate(angle)
    // an isolated, padded frame cannot sample neighbouring poses when turned or scaled
    ctx.drawImage(this.frames[row][this.variant], -34 * scale, -38 * scale, 68 * scale, 76 * scale)
    if (row === 2) {
      const [mx, my] = chetnikCoverArt.muzzles[this.variant]
      ctx.fillStyle = '#ffe5a0'
      ctx.fillRect((mx - 34) * scale, (my - 38) * scale, 4 * scale, 4 * scale)
    }
    ctx.restore()
  }

  render(ctx) {
    if (this.faction === 'nemci') return this.renderGerman(ctx)
    if (!this.inTrench) return this.renderStanding(ctx)
    if (!this.shown || !this.frames) return
    const { state, stateTime } = this.body
    if (state === 'idle' || (state === 'dead' && stateTime >= trench.fallTime)) return
    ctx.save()
    ctx.imageSmoothingEnabled = false
    if (state === 'dead') {
      const collapse = Math.min(1, stateTime / .35)
      const settle = Math.min(1, Math.max(0, (stateTime - .35) / (trench.fallTime - .35)))
      const direction = this.variant % 2 ? 1 : -1
      if (collapse < 1) this.renderFigure(ctx, 1, {
        x: direction * collapse * 3, y: collapse * 6, angle: direction * collapse * .2, alpha: 1 - collapse,
      })
      this.renderFigure(ctx, 3, { x: direction * collapse * 3, y: collapse * 6 + settle * 16,
        angle: direction * settle * .08, alpha: collapse })
    } else if (state === 'attack') {
      const phase = stateTime % shotInterval
      const recoil = Math.max(0, 1 - phase / .09)
      this.renderFigure(ctx, phase < .055 ? 2 : 1, { y: recoil * 1.8, angle: recoil * .012 })
    } else {
      const breath = Math.sin(this.animationTime * 2.7 + this.idlePhase)
      const rise = Math.min(1, stateTime / .28)
      if (rise < 1) this.renderFigure(ctx, 0, { alpha: 1 - rise })
      this.renderFigure(ctx, 1, { x: Math.sin(this.animationTime * 1.3 + this.idlePhase) * .45,
        y: (1 - rise) * 10 + breath * .65, angle: breath * .006, alpha: rise })
    }
    ctx.restore()
  }

  /** One full-body atlas supplies the street fighter and its upper-body view behind the trench. */
  renderGerman(ctx) {
    if (!this.shown || !this.image.naturalWidth) return
    const { body, scale } = this
    const { state, stateTime } = body
    if (this.inTrench && (state === 'idle' || body.dead && stateTime >= trench.fallTime)) return
    let name = 'idle', time = stateTime
    if (body.dead) name = this.inTrench ? 'hit' : 'dead'
    else if (this.sinceHit < .34) {
      name = 'hit'
      time = this.sinceHit
    } else if (state === 'move') {
      name = this.walkDirection < 0 ? 'walk-left' : 'walk-right'
      time = this.walked / germanTrenchArt.stride * .72
    } else if (state === 'aim' || state === 'attack') {
      name = 'attack'
      time = state === 'attack' ? stateTime % (body.shotInterval ?? shotInterval) : 0
    }
    const { width, height, gutter, anchor, clips, muzzle } = germanTrenchArt
    const frame = sampleArtClip(clips[name], time)
    const [sx, sy] = atlasFrame(width, height, frame.frame, frame.row, gutter)
    const top = this.inTrench ? 16 : 0
    const sink = this.inTrench && body.dead ? Math.min(76, stateTime / trench.fallTime * 76) : 0
    const drawnHeight = this.inTrench ? 76 - sink : height
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.translate(this.x, this.y)
    const breath = !this.inTrench && name === 'idle' ? .005 * (1 - Math.cos(this.animationTime * 2 * Math.PI / 2.8)) : 0
    ctx.scale(scale, scale * (1 + breath))
    const dy = this.inTrench ? -38 + sink : -anchor.y
    ctx.drawImage(this.image, sx, sy + top, width, drawnHeight, -anchor.x, dy, width, drawnHeight)
    if (state === 'attack' && this.sinceHit >= .34 && stateTime % (body.shotInterval ?? shotInterval) < .055) {
      ctx.fillStyle = '#ffe5a0'
      ctx.fillRect(muzzle[0] - anchor.x - 2, dy + muzzle[1] - top - 2, 4, 4)
    }
    ctx.restore()
  }

  /** The unoccluded figure has feet on its world point and holds the last drawn collapse pose. */
  renderStanding(ctx) {
    if (!this.shown || !this.image.naturalWidth) return
    const { state, stateTime } = this.body
    let frame = 0, angle = 0, squeeze = 0
    if (state === 'move') frame = [3, 4, 5, 4][Math.floor(this.walked / stride * 4) % 4]
    else if (state === 'dead') {
      frame = stateTime < .12 ? 0 : stateTime < .75 ? 1 : 2
      if (frame === 1) angle = -.45 * Math.min(1, (stateTime - .12) / .63)
    } else if (state === 'attack') {
      if (stateTime % shotInterval < .055) frame = 6
      squeeze = Math.max(0, 1 - stateTime % shotInterval / .085) * .014
    } else squeeze = (1 + Math.sin(this.animationTime * 3)) * .004
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.translate(this.x, this.y)
    ctx.rotate(angle)
    ctx.scale(this.scale, this.scale * (1 - squeeze))
    const { width, height, anchor, gutter, muzzle } = standingArt
    ctx.drawImage(this.image, ...atlasFrame(width, height, frame, 0, gutter), -anchor.x, -anchor.y, width, height)
    if (state === 'attack' && frame === 6) {
      ctx.fillStyle = '#ffe5a0'
      ctx.fillRect(muzzle[0] - anchor.x - 2, muzzle[1] - anchor.y - 2, 4, 4)
    }
    ctx.restore()
  }
}
