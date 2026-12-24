import * as THREE from 'three'
import { assets } from '/config.js'
import { smokeDensity } from '/core3d/smokeDensity.js'

/**
 * The trail of a hurt plane: a puff every `every` seconds, left in the air where it was given off, rising `rise` metres
 * a second and growing from `startSize` to `endSize` times the plane's `scale` as it fades. The worse the plane's
 * `harm`, from 0 to 1, the longer, thicker and darker its smoke: it lives from `life[0]` to `life[1]` seconds, is from
 * `opacity[0]` to `opacity[1]` thick and goes from `color[0]` to `color[1]`. A puff within `clear` plane `scale`s of
 * the camera fades to nothing as it nears it, as a chase camera flies through the trail, whose puffs went by its lens
 * as one big ball.
 */
export const smokeTrail = { every: .04, rise: 1, startSize: .3, endSize: 2, life: [1, 3], opacity: [.2, .45],
  color: [0x9a9a96, 0x2e2b28], clear: 6 }

const light = new THREE.Color(smokeTrail.color[0]), dark = new THREE.Color(smokeTrail.color[1])
const lerp = ([from, to], share) => from + (to - from) * share

const seen = new THREE.Vector3(), along = new THREE.Vector3()

/** Fades a `puff` by how near it is to the `camera` that draws it. */
function nearCamera(puff, camera) {
  const { shown, clear } = puff.userData
  puff.material.opacity = shown * Math.min(1, puff.getWorldPosition(seen).distanceTo(camera.position) / clear)
}

/** Puffs given off at a point of a plane, left behind in its `parent` as it flies on, as smoke trails in the air. */
export default class SmokeTrail {
  constructor(parent, scale = 1, options = {}) {
    Object.assign(this, { parent, scale })
    this.settings = { ...smokeTrail, ...options }
    this.settings.every /= smokeDensity
    this.texture = new THREE.TextureLoader().load(`${assets.textures}particles/smoke.webp`)
    this.puffs = []
    this.wait = 0
  }

  /**
   * Lets `dt` seconds pass: gives off puffs on the way to `point`, in the parent's space, each where the plane was when
   * it was due, as bad as `harm`, and ages the old.
   */
  update(dt, point, harm) {
    for (const puff of this.puffs) this.age(puff, dt)
    const from = this.last ?? point
    this.wait -= dt
    for (; this.wait <= 0; this.wait += this.settings.every) {
      const late = dt ? Math.min(1, -this.wait / dt) : 0
      this.age(this.puff(along.lerpVectors(point, from, late), harm), -this.wait)
    }
    this.last = (this.last ?? new THREE.Vector3()).copy(point)
    for (const puff of this.puffs.filter(({ userData }) => userData.age >= userData.life)) this.remove(puff)
  }

  puff(point, harm) {
    const { life, opacity, clear } = this.settings
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.texture, transparent: true, depthWrite: false,
      color: light.clone().lerp(dark, harm) }))
    sprite.position.copy(point)
    // each turned its own way, so the puffs do not look stamped
    sprite.material.rotation = Math.random() * Math.PI * 2
    Object.assign(sprite.userData, { age: 0, life: lerp(life, harm), opacity: lerp(opacity, harm),
      clear: clear * this.scale })
    sprite.onBeforeRender = (renderer, scene, camera) => nearCamera(sprite, camera)
    this.parent.add(sprite)
    this.puffs.push(sprite)
    this.age(sprite, 0)
    return sprite
  }

  age(sprite, dt) {
    const { rise, startSize, endSize } = this.settings
    const { userData } = sprite
    userData.age += dt
    const done = Math.min(1, userData.age / userData.life)
    sprite.position.y += rise * dt
    sprite.scale.setScalar(this.scale * lerp([startSize, endSize], Math.sqrt(done)))
    userData.shown = userData.opacity * (1 - done)
    sprite.material.opacity = userData.shown
  }

  remove(sprite) {
    sprite.removeFromParent()
    sprite.material.dispose()
    this.puffs.splice(this.puffs.indexOf(sprite), 1)
  }

  /** Its puffs gone at once. */
  clear() {
    [...this.puffs].forEach(sprite => this.remove(sprite))
  }

  dispose() {
    this.clear()
    this.texture.dispose()
  }
}
