import { MathUtils, Vector3 } from 'three'
import { Explosion } from '/core3d/Particles.js'

/** How long the flash burns, in seconds. */
export const flashTime = .105

/**
 * The flashes of barrels, in metres: how far ahead of the muzzle the fire `reach`es as it is lit, how wide it opens
 * there (`spread`), how large each of its `num` sparks is (`size`), the picture of a spark (`file`), a ball of fire
 * unless given, and how much longer the fire `stretch`es ahead and its sparks `swell` by the time it goes out.
 */
export const barrelFlashes = {
  /** A gun's, a tank's or a mortar's. */
  cannon: { reach: .55, spread: .3, size: .48, num: 9, stretch: 2, swell: .67 },
  /** A rifle's or a machine gun's. */
  // a rifle's fire is many sparks of flame packed so close that they melt into one tongue; it swells as it bursts out,
  // stretching little, as sparks pulled apart would show as separate dots
  smallArm: { reach: .1, spread: .05, size: .05, num: 20, file: 'fire.webp', stretch: .6, swell: 1 },
}

const ahead = new Vector3(0, 0, 1)

/**
 * The flash of a barrel, of one of the `barrelFlashes`, a cannon's unless given: a cone of fire out of its muzzle along
 * the barrel's `way`, that shoots ahead and fades as the shot leaves. Its `mesh` goes into the scene, or into a group
 * that stands at the scene's origin, in whose space the points and ways are given.
 */
export default class BarrelFlash {
  constructor({ reach, spread, size, num, file, stretch, swell } = barrelFlashes.cannon) {
    Object.assign(this, { reach, spread, size, stretch, swell })
    this.burst = new Explosion({ size, num, color: 0xffc182, ...file && { file } })
    this.mesh = this.burst.mesh
    this.mesh.visible = false
    // its fire stands at the muzzle from the start, so the barrel's bounds never take in a far spark
    this.shape()
    this.age = Infinity
    this.fresh = false
  }

  /** A shot leaves the muzzle at the point `at` (`x`, `y`, `z`) along the unit vector `way`. */
  fire(at, way) {
    this.burst.reset({ pos: at, randomize: false })
    this.shape()
    this.point(way)
    this.age = 0
    this.fresh = true
  }

  /** The fire fills a cone ahead of the muzzle, wider the farther it is, anew for each shot. */
  shape() {
    const { array } = this.mesh.geometry.attributes.position, { reach, spread } = this
    for (let i = 0; i < array.length; i += 3) {
      const along = MathUtils.randFloat(.05, 1) * reach, across = (.15 + along / reach) * spread / 2
      array[i] = MathUtils.randFloatSpread(2 * across)
      array[i + 1] = MathUtils.randFloatSpread(2 * across)
      array[i + 2] = along
    }
    this.mesh.geometry.attributes.position.needsUpdate = true
    this.mesh.geometry.computeBoundingSphere()
  }

  point(way) {
    if (way) this.mesh.quaternion.setFromUnitVectors(ahead, way)
  }

  /**
   * It burns on `dt` seconds more, or shows as it is lit when it has just fired, at the muzzle's point `at` and along
   * its `way` if given, as the barrel moves; `hidden`, it shows none.
   */
  update(dt, { at, way, hidden = false } = {}) {
    const { mesh } = this
    if (this.fresh) this.fresh = false
    else this.age += dt
    mesh.visible = !hidden && this.age < flashTime
    if (!mesh.visible) return
    const progress = this.age / flashTime
    if (at) mesh.position.copy(at)
    this.point(way)
    // it shoots ahead out of the barrel more than it widens
    mesh.scale.set(1 + progress * .5, 1 + progress * .5, 1 + progress * this.stretch)
    mesh.material.opacity = 1 - progress ** 2
    mesh.material.size = this.size * (1 + progress * this.swell)
  }
}
