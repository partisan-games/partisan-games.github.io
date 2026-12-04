import { Box3, DirectionalLight, Group, HemisphereLight, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import OverlayView from '/core3d/OverlayView.js'
import { Smoke } from '/core3d/Particles.js'

/**
 * How far above his seat and behind its middle the gunner has his eyes, in metres: there the ring of the sight is
 * round the middle of his view, measured on the model.
 */
const sighting = { up: 1.03, back: .15 }
/** The barrels smoke from `heat` on, and thickest when too hot. */
const smoking = { heat: .5 }

/** Where the gunner of the Flakvierling `model` has his eyes, in its own metres: behind its ring sight. */
export function gunnerEye(model) {
  const seat = new Box3()
  model.updateMatrixWorld(true)
  model.traverse(part => {
    if (part.isMesh && /seat/i.test(part.material.name)) seat.union(new Box3().setFromObject(part, true))
  })
  const middle = seat.getCenter(new Vector3())
  return new Vector3(middle.x, seat.max.y + sighting.up, middle.z - sighting.back)
}

/** The middle of the muzzles of the Flakvierling `model`, in its own metres: the parts that reach farthest along +z. */
function muzzlesOf(model) {
  const whole = new Box3().setFromObject(model, true)
  const muzzles = new Box3()
  model.traverse(part => {
    if (!part.isMesh) return
    const box = new Box3().setFromObject(part, true)
    if (box.max.z > whole.max.z - .05) muzzles.union(box)
  })
  return new Vector3(muzzles.getCenter(new Vector3()).x, muzzles.getCenter(new Vector3()).y, whole.max.z)
}

/**
 * The Flakvierling seen from its gunner's seat, drawn over the world, so the train and the trees do not cut into it:
 * its four barrels ahead of him, turning and rising with his look, kicking back a little at each round, and smoking
 * as the `firearm`'s barrels grow hot. `muzzle` is where its rounds leave, as a camera at the gunner's eyes sees it:
 * x to the right, y up and -z ahead.
 */
export default class FlakView {
  constructor(player, description, firearm) {
    Object.assign(this, { player, firearm })
    this.shots = player.shotsFired
    this.kick = 0
    this.overlay = new OverlayView(new PerspectiveCamera(60, 1, .05, 10))
    const model = loadedModel(description).clone(true)
    const eye = gunnerEye(model)
    model.position.copy(eye).negate()
    // its barrels lie along +z, and the view looks along -z
    this.gun = new Group().add(model)
    this.gun.rotation.y = Math.PI
    this.muzzle = muzzlesOf(model).sub(eye).applyAxisAngle(new Vector3(0, 1, 0), Math.PI)
    this.smoke = new Smoke({ num: 16, size: .35, maxRadius: .08, minVelocity: .4, maxVelocity: 1, min: -1.2 })
    this.smoke.mesh.position.copy(this.muzzle)
    this.smoke.mesh.visible = false
    const light = new DirectionalLight(0xffe8c8, 2.2)
    light.position.set(-1, 2, 1)
    this.overlay.scene.add(this.gun, this.smoke.mesh, new HemisphereLight(0xfff5e3, 0xa69a8a, 1.8), light)
  }

  update(dt) {
    const fired = this.player.shotsFired > this.shots
    this.shots = this.player.shotsFired
    this.kick = fired ? 1 : Math.max(0, this.kick - 14 * dt)
    // the rounds shake the whole mount, the gunner with it
    this.gun.position.set((Math.random() - .5) * .004 * this.kick, (Math.random() - .5) * .004 * this.kick, .02 * this.kick)
    const haze = MathUtils.smoothstep(this.firearm.heat, smoking.heat, 1)
    this.smoke.mesh.visible = haze > 0
    this.smoke.mesh.material.opacity = haze
    if (haze > 0) this.smoke.update(dt)
  }

  /** Draws the gun over the world `renderer` has drawn this frame, seen as wide as the screen's `aspect`. */
  renderOver(renderer, aspect) {
    if (!this.player.alive) return
    this.overlay.fit(aspect)
    this.overlay.render(renderer)
  }
}
