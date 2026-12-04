import { Box3, DirectionalLight, Group, HemisphereLight, PerspectiveCamera, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import OverlayView from '/core3d/OverlayView.js'

/**
 * How far above his seat and behind its middle the gunner has his eyes, in metres: there the ring of the sight is
 * round the middle of his view, measured on the model.
 */
const sighting = { up: 1.03, back: .15 }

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

/**
 * The Flakvierling seen from its gunner's seat, drawn over the world, so the train and the trees do not cut into it:
 * its four barrels ahead of him, turning and rising with his look, kicking back a little at each round.
 */
export default class FlakView {
  constructor(player, description) {
    this.player = player
    this.shots = player.shotsFired
    this.kick = 0
    this.overlay = new OverlayView(new PerspectiveCamera(60, 1, .05, 10))
    const model = loadedModel(description).clone(true)
    model.position.copy(gunnerEye(model)).negate()
    // its barrels lie along +z, and the view looks along -z
    this.gun = new Group().add(model)
    this.gun.rotation.y = Math.PI
    const light = new DirectionalLight(0xffe8c8, 2.2)
    light.position.set(-1, 2, 1)
    this.overlay.scene.add(this.gun, new HemisphereLight(0xfff5e3, 0xa69a8a, 1.8), light)
  }

  update(dt) {
    const fired = this.player.shotsFired > this.shots
    this.shots = this.player.shotsFired
    this.kick = fired ? 1 : Math.max(0, this.kick - 14 * dt)
    // the rounds shake the whole mount, the gunner with it
    this.gun.position.set((Math.random() - .5) * .004 * this.kick, (Math.random() - .5) * .004 * this.kick, .02 * this.kick)
  }

  render(renderer, aspect) {
    this.overlay.fit(aspect)
    this.overlay.render(renderer)
  }
}
