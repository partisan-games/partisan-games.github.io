import { Group, Quaternion } from 'three'
import atlasFrame, { sampleArtClip } from '/core/actor/atlasFrame.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { billboard } from '/core3d/assets/pixelArt.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'

export const coverSoldierArt = {
  view: 'front',
  picture: 'game-ready/vojnici/nemacki-vojnik-spreda.webp', flash: 'pucanje.png',
  width: 224, height: 212, gutter: 4, standingPixels: 180,
  anchor: { x: 112, y: 197 }, muzzle: [112, 53], stride: 1.27, headroom: .45,
  clips: {
    idle: { row: 0, ms: [1000] },
    'walkLeft': { row: 1, ms: [180, 180, 180, 180], loop: true },
    'walkRight': { row: 2, ms: [180, 180, 180, 180], loop: true },
    attack: { row: 3, ms: [100, 160, 360, 580], loop: true },
    hit: { row: 4, ms: [80, 80, 80, 80] },
    dead: { row: 5, ms: [120, 180, 200, 300] },
  },
}

const { width, height, gutter, anchor, muzzle, clips } = coverSoldierArt
const clipSeconds = clip => clip.ms.reduce((sum, ms) => sum + ms, 0) / 1000
const walkSeconds = clipSeconds(clips.walkLeft)
const hitSeconds = clipSeconds(clips.hit)
const flashSeconds = .055
const upperTop = 17
const breathSeconds = 2.8

/** Sample only this frame's pixels, and only its head and weapon when he is behind cover. */
function showPose(sprite, name, time, top, visibleHeight) {
  const { row, frame } = sampleArtClip(clips[name], time)
  const [x, y] = atlasFrame(width, height, frame, row, gutter)
  const { map } = sprite.material
  map.repeat.set(width / map.image.width, visibleHeight / map.image.height)
  map.offset.set(x / map.image.width, 1 - (y + top + visibleHeight) / map.image.height)
}

/** Frontal rifleman with directional steps and a cropped view behind cover. */
export default class CoverSoldierSprite {
  constructor(body, { texture, flashPicture, camera }) {
    Object.assign(this, { body, camera })
    this.pixelsPerMeter = coverSoldierArt.standingPixels / body.size.height
    this.upperHeight = Math.round(coverSoldierArt.headroom * this.pixelsPerMeter)
    this.whole = billboard(texture, { pxPerMeter: this.pixelsPerMeter })
    this.whole.center.set(anchor.x / width, 1 - anchor.y / height)
    this.whole.scale.set(width / this.pixelsPerMeter, height / this.pixelsPerMeter, 1)
    this.upper = billboard(texture, { pxPerMeter: this.pixelsPerMeter })
    this.upper.center.x = anchor.x / width
    this.upper.scale.set(width / this.pixelsPerMeter, this.upperHeight / this.pixelsPerMeter, 1)
    this.mesh = new Group().add(this.whole, this.upper)
    if (flashPicture) {
      this.flash = billboard(flashPicture, { pxPerMeter: 100 })
      this.flash.center.set(.5, .5)
      this.mesh.add(this.flash)
    }
    this.cameraRotation = new Quaternion()
    this.walked = 0
    this.walkName = 'walkRight'
    this.hitsSeen = body.hitsTaken
    this.hitTime = Infinity
    this.burstSound = new Sound('rafal.mp3', { loop: true, profile: 'rifle', spatial: audioPoint(this) })
    this.sounds = [this.burstSound]
    this.update(0)
  }

  update(dt) {
    const { body } = this
    this.hitTime = body.hitsTaken > this.hitsSeen ? 0 : this.hitTime + dt
    this.hitsSeen = body.hitsTaken
    if (body.state === 'move') this.updateWalk(dt)
    else this.walked = 0
    this.mesh.position.set(body.x, body.y - body.size.height / 2, body.z)
    this.burstSound.setPlaying(body.state === 'attack')
    this.whole.visible = !body.inCover
    this.upper.visible = body.inCover && (body.state === 'aim' || body.state === 'attack'
      || body.dead && body.stateTime < frontSoldier.fallTime)
    const firing = body.state === 'attack' && body.stateTime % frontSoldier.shotInterval < flashSeconds
    const { name, time } = this.animation(firing)
    if (this.whole.visible) {
      showPose(this.whole, name, time, 0, height)
      // Scale around the boot anchor so a breath moves the shoulders by about two pixels at catalogue scale.
      const breath = name === 'idle' ? .006 * (1 - Math.cos(2 * Math.PI * time / breathSeconds)) : 0
      this.whole.scale.y = (height / this.pixelsPerMeter) * (1 + breath)
    }
    if (this.upper.visible) {
      this.upper.position.y = body.goal.cover + coverSoldierArt.headroom - this.upper.scale.y
      showPose(this.upper, name, time, upperTop, this.upperHeight)
    }
    if (this.flash) this.updateFlash(firing)
  }

  updateWalk(dt) {
    const { vx, vz } = this.body
    const [rightX, , rightZ] = this.camera?.matrixWorld.elements ?? [1, 0, 0]
    const across = vx * rightX + vz * rightZ
    if (Math.abs(across) > 1e-6) this.walkName = across < 0 ? 'walkLeft' : 'walkRight'
    this.walked += Math.hypot(vx, vz) * dt
  }

  animation(firing) {
    const { state, stateTime, dead } = this.body
    if (dead) return { name: 'dead', time: stateTime }
    if (this.hitTime < hitSeconds) return { name: 'hit', time: this.hitTime }
    if (state === 'move') return { name: this.walkName, time: this.walked / coverSoldierArt.stride * walkSeconds }
    if (state === 'aim' || state === 'attack') return { name: 'attack', time: firing ? clips.attack.ms[0] / 1000 : 0 }
    return { name: 'idle', time: stateTime }
  }

  updateFlash(firing) {
    this.flash.visible = firing && this.hitTime >= hitSeconds && (this.whole.visible || this.upper.visible)
    if (!this.flash.visible) return
    const foot = this.upper.visible ? upperTop + this.upperHeight : anchor.y
    this.flash.position.set((muzzle[0] - anchor.x) / this.pixelsPerMeter, (foot - muzzle[1]) / this.pixelsPerMeter, .02)
    if (this.camera) this.flash.position.applyQuaternion(this.camera.getWorldQuaternion(this.cameraRotation))
    if (this.upper.visible) this.flash.position.y += this.upper.position.y
  }
}
