import { viewport } from '../../io/canvas2d.js'
import { overlaps } from '../../collision/rectangles.js'
import { exitedLeftFully, offScreen } from '/core/utils/bounds.js'
import Vector from '../../Vector.js'
import { origins, FPS } from '../../constants.js'
import { assets } from '/config.js'
import { assetVariant } from '/core/io/phoneAssets.js'
import imageAsset, { onImageLoad } from '/core/io/imageAsset.js'
import Sound from '/core/io/audio/SoundSource.js'

export default class GameObject2D {
  #angle = 0

  constructor(src, {
    width, height, x = 200, y = 200, z = 0, scale = 1, speed = 0, flammable = false, origin = origins.center,
    flipY = 1, flipX = 1, scaleX = 1, scaleY = 1, shadow = false, debug = false, alive = true, smoky = false, visible = true,
    tunedFps = FPS, gameAssets, assetSize,
  } = {}) {
    this.tunedFps = tunedFps // the frame rate its per-frame values, such as friction, were tuned at
    this.position = new Vector(x, y, z)
    this.gameAssets = gameAssets
    this.assetSize = assetSize ?? (gameAssets && { width: (width ?? 0) * viewport.scale, height: (height ?? 0) * viewport.scale })
    if (src) this.loadImage(src, width, height, scale)
    else {
      this.width = width || 10
      this.height = height || 10
    }
    this.speed = speed
    this.sounds = []
    this.flammable = flammable
    this.origin = origin
    this.flipY = flipY
    this.flipX = flipX
    this.scaleX = scaleX
    this.scaleY = scaleY
    this.shadow = shadow
    this.debug = debug
    this.alive = alive
    this.smoky = smoky
    this.visible = visible
    this.tags = new Set()
    this.children = []
  }

  loadImage(src, width, height, scale) {
    this.width = width
    this.height = height
    this.imageSize = { width, height, scale }
    if (this.gameAssets?.images) return this.setImage(src)
    this.image = new Image()
    this.imageLoaded = new Promise(resolve => {
      this.image.onload = () => {
        this.setSize(width, height, scale)
        this.onload()
        resolve(this.image)
      }
    })
    this.setImage(src)
  }

  onload() {} // for subclasses

  setImage(src) {
    const path = assets.images + src
    this.sourceImagePath = path
    this.imageVariant = assetVariant(path, this.gameAssets, this.assetSize)
    const url = this.imageVariant?.url ?? path
    if (!this.gameAssets?.images) {
      this.image.src = url
      return
    }
    const image = this.image = imageAsset(url, this.gameAssets)
    this.imageLoaded = new Promise(resolve => {
      onImageLoad(image, () => {
        if (this.image === image) {
          const { width, height, scale } = this.imageSize
          this.setSize(width, height, scale)
          this.onload()
        }
        resolve(image)
      })
    })
  }

  get sourceWidth() {
    return this.imageVariant?.sourceWidth ?? this.image.naturalWidth
  }

  get sourceHeight() {
    return this.imageVariant?.sourceHeight ?? this.image.naturalHeight
  }

  sourceRect(x, y, width, height) {
    if (!this.imageVariant) return [x, y, width, height]
    const sx = this.imageVariant.width / this.sourceWidth, sy = this.imageVariant.height / this.sourceHeight
    return [x * sx, y * sy, width * sx, height * sy]
  }

  setSize = (width, height, scale) => {
    if (!width && !height) {
      this.width = this.sourceWidth * scale
      this.height = this.sourceHeight * scale
    } else if (width && !height)
      this.height = (width / this.sourceWidth) * this.sourceHeight
    else if (!width && height)
      this.width = (height / this.sourceHeight) * this.sourceWidth
  }

  get diagonal() {
    return Math.hypot(this.width, this.height)
  }

  get x() {
    return this.position.x
  }

  set x(val) {
    this.position.x = val
  }

  get y() {
    return this.position.y
  }

  set y(val) {
    this.position.y = val
  }

  setPosition(x, y, z) {
    this.position.set({ x, y, z })
  }

  placeOnGround(y) {
    this.y = y - this.height / 2
  }

  get angle() {
    return this.#angle
  }

  set angle(angle) {
    this.#angle = (angle + Math.PI * 2) % (Math.PI * 2)
  }

  get speed() {
    return Math.hypot(this.dx, this.dy)
  }

  set speed(speed) {
    this.dx = speed * Math.cos(this.angle)
    this.dy = speed * Math.sin(this.angle)
  }

  stop() {
    this.speed = 0
  }

  get shown() {
    return this.visible && !this.offScreen
  }

  get dead() {
    return !this.alive
  }

  show() {
    this.visible = true
  }

  hide() {
    this.visible = false
  }

  vanish() {
    this.hide()
    this.stop()
  }

  die() {
    this.stop()
    this.alive = false
  }

  /** Objects collide as unturned rectangles that overlap, not just touch. */
  collidesWith(other) {
    return this.visible && other.visible && overlaps(this, other)
  }

  distanceTo(other) {
    return this.position.distanceTo(other.position)
  }

  get offScreen() {
    return offScreen(this)
  }

  checkBounds() {}

  reenterFromRight(callback) {
    if (!exitedLeftFully(this)) return

    this.x = viewport.width + this.width / 2
    this.audioRevision = (this.audioRevision ?? 0) + 1
    if (callback) callback()
  }

  set flammable(flammable) {
    if (flammable) {
      if (!this.burnSound) {
        this.burnSound = new Sound('fire.mp3', { volume: .3, loop: true, profile: 'fire', spatial: { getPosition: () => this.position } })
        this.sounds.push(this.burnSound)
      }
      import('../effects/Flame.js')
        .then(module => {
          this.flame = new module.default()
        })
    }
  }

  get flammable() {
    return Boolean(this.flame)
  }

  get burning() {
    return this.flammable && this.dead
  }

  log(name) {
    if (name && this.constructor.name !== name) return

    const x = this.x.toFixed()
    const y = this.y.toFixed()
    const width = this.width?.toFixed()
    const height = this.height?.toFixed()
    const dx = this.dx.toFixed()
    const dy = this.dy.toFixed()
    const speed = this.speed.toFixed()
    const angle = this.angle.toFixed(2)
    console.log(`${this.constructor.name} x: ${x}, y: ${y}, width: ${width}, height: ${height}, dx: ${dx}, dy: ${dy}, speed: ${speed}, angle: ${angle}, visible: ${this.visible}, alive: ${this.alive}`)
  }

  updateMovement(dt) {
    if (!this.dx && !this.dy) return

    this.x += this.dx * dt
    this.y += this.dy * dt
  }

  updateFlame(dt) {
    this.burnSound?.setPlaying(Boolean(this.burning && this.visible))
    if (!this.burning) return

    this.flame.x = this.x
    this.flame.y = this.y

    this.flame.update(dt)
  }

  update(dt) {
    if (dt === undefined) console.error(this.constructor.name, 'does not pass delta time.', dt)

    this.updateMovement(dt)
    this.checkBounds()
    this.updateFlame(dt)
  }
}
