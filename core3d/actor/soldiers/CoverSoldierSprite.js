import { Group, Quaternion } from 'three'
import atlasFrame, { sampleArtClip, clipSeconds } from '/core/actor/sprites/atlasFrame.js'
import frontAnimation from '/core/actor/soldiers/frontAnimation.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { billboard } from '/core3d/assets/pixelArt.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { germanLateInfantry } from '/core/actor/soldiers/uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

export const coverSoldierArt = {
  uniform: germanLateInfantry, firearm: 'kar98k',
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

const sharedWalk = { ...coverSoldierArt, src: coverSoldierArt.picture, bounds: [67, 17, 157, 197],
  clips: { walk: coverSoldierArt.clips.walkRight, walkLeft: coverSoldierArt.clips.walkLeft, walkRight: coverSoldierArt.clips.walkRight } }

export const coverSoldierViews = {
  front: { ...coverSoldierArt, parts: [sharedWalk] },
  side: {
    uniform: coverSoldierArt.uniform, firearm: coverSoldierArt.firearm, view: 'side',
    picture: 'game-ready/vojnici/nemacki-vojnik-bocno.webp', src: 'game-ready/vojnici/nemacki-vojnik-bocno.webp',
    flash: coverSoldierArt.flash, width: 288, height: 224, gutter: 4, standingPixels: 180,
    anchor: { x: 144, y: 208 }, bounds: [99, 28, 189, 208], muzzle: [228, 72],
    stride: coverSoldierArt.stride, headroom: coverSoldierArt.headroom, breathing: false,
    coverTop: { idle: 28, attack: 44, hit: 32, dead: 44 }, parts: [sharedWalk],
    clips: {
      idle: { row: 0, frameColumns: [0, 1, 1, 0], ms: [700, 700, 700, 700], loop: true },
      attack: { row: 1, ms: [45, 45, 45, 45], loop: true },
      hit: { row: 2, ms: [80, 80, 80, 80] },
      dead: { row: 3, ms: [120, 180, 200, 300] },
    },
  },
}

const flashSeconds = .055
const upperTop = 17
const breathSeconds = 2.8

/** Sample only this frame's pixels, and only its head and weapon when he is behind cover. */
function showPose(sprite, art, name, time, top, visibleHeight) {
  const { width, height, gutter, clips } = art
  const { row, frame } = sampleArtClip(clips[name], time)
  const [x, y] = atlasFrame(width, height, frame, row, gutter)
  const { map } = sprite.material
  map.repeat.set(width / map.image.width, visibleHeight / map.image.height)
  map.offset.set(x / map.image.width, 1 - (y + top + visibleHeight) / map.image.height)
}

/** Rifleman with shared directional steps and a cropped combat view behind cover. */
export default class CoverSoldierSprite {
  constructor(body, { texture, flashPicture, camera, art = coverSoldierArt, walkTexture }) {
    Object.assign(this, { body, camera, art })
    const { width, height, anchor } = art
    this.pixelsPerMeter = art.standingPixels / body.size.height
    this.upperHeight = Math.round(art.headroom * this.pixelsPerMeter)
    this.whole = billboard(texture, { pxPerMeter: this.pixelsPerMeter })
    this.whole.center.set(anchor.x / width, 1 - anchor.y / height)
    this.whole.scale.set(width / this.pixelsPerMeter, height / this.pixelsPerMeter, 1)
    this.upper = billboard(texture, { pxPerMeter: this.pixelsPerMeter })
    this.upper.center.x = anchor.x / width
    this.upper.scale.set(width / this.pixelsPerMeter, this.upperHeight / this.pixelsPerMeter, 1)
    this.mesh = new Group().add(this.whole, this.upper)
    this.walkArt = walkTexture && art.parts?.[0]
    this.animationArt = this.walkArt ? { ...art, clips: { ...this.walkArt.clips, ...art.clips } } : art
    if (this.walkArt) {
      const { width, height, anchor, standingPixels } = this.walkArt
      const pixelsPerMeter = standingPixels / body.size.height
      this.walker = billboard(walkTexture, { pxPerMeter: pixelsPerMeter })
      this.walker.center.set(anchor.x / width, 1 - anchor.y / height)
      this.walker.scale.set(width / pixelsPerMeter, height / pixelsPerMeter, 1)
      this.mesh.add(this.walker)
    }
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
    this.burstSound = new Sound(gunSounds.burst.shot, { loop: true, profile: 'rifle', spatial: audioPoint(this) })
    this.sounds = [this.burstSound]
    this.update(0)
  }

  update(dt) {
    const { body, art } = this
    const { height } = art
    this.hitTime = body.hitsTaken > this.hitsSeen ? 0 : this.hitTime + dt
    this.hitsSeen = body.hitsTaken
    if (body.state === 'move') this.updateWalk(dt)
    else this.walked = 0
    this.mesh.position.set(body.x, body.y - body.size.height / 2, body.z)
    this.burstSound.setPlaying(body.state === 'attack')
    this.upper.visible = Boolean(body.inCover && (body.state === 'aim' || body.state === 'attack'
      || body.dead && body.stateTime < frontSoldier.fallTime))
    const firing = body.state === 'attack' && body.stateTime % body.shotInterval < flashSeconds
    const { hitTime, walkName, walked } = this
    const { name, time } = frontAnimation(body, this.animationArt, { hitTime, walkName, walked })
    const walking = Boolean(this.walker && name.startsWith('walk'))
    this.whole.visible = !body.inCover && !walking
    if (this.walker) {
      this.walker.visible = !body.inCover && walking
      if (this.walker.visible) showPose(this.walker, this.walkArt, name, time, 0, this.walkArt.height)
    }
    if (this.whole.visible) {
      showPose(this.whole, art, name, time, 0, height)
      // Scale around the boot anchor so a breath moves the shoulders by about two pixels at catalogue scale.
      const breath = name === 'idle' && art.breathing !== false ? .006 * (1 - Math.cos(2 * Math.PI * time / breathSeconds)) : 0
      this.whole.scale.y = (height / this.pixelsPerMeter) * (1 + breath)
    }
    if (this.upper.visible) {
      this.upperTop = art.coverTop?.[name] ?? upperTop
      this.upper.position.y = body.goal.cover + art.headroom - this.upper.scale.y
      showPose(this.upper, art, name, time, this.upperTop, this.upperHeight)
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

  updateFlash(firing) {
    const { anchor, muzzle, clips } = this.art
    this.flash.visible = firing && this.hitTime >= clipSeconds(clips.hit) && (this.whole.visible || this.upper.visible)
    if (!this.flash.visible) return
    const foot = this.upper.visible ? this.upperTop + this.upperHeight : anchor.y
    this.flash.position.set((muzzle[0] - anchor.x) / this.pixelsPerMeter, (foot - muzzle[1]) / this.pixelsPerMeter, .02)
    if (this.camera) this.flash.position.applyQuaternion(this.camera.getWorldQuaternion(this.cameraRotation))
    if (this.upper.visible) this.flash.position.y += this.upper.position.y
  }
}
