import { AnimationMixer, LoopRepeat } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * A peasant cart with its horse, loaded with a sack, in metres as made: 870 triangles; the horse stands harnessed,
 * moving its body, head and tail. `angle` turns it to face -z, as the vehicles do.
 */
export const horseCart = { name: 'Seljačka kola', model: { file: 'vehicle/horse-cart/model.glb', scale: 1, angle: Math.PI } }

export const models = [horseCart.model]

/** A cart whose harnessed horse stands and stirs, its motions repeated for as long as it stands. */
export default class HorseCart {
  constructor() {
    const prepared = loadedModel(horseCart.model)
    this.mesh = clone(prepared)
    this.mesh.name = 'HorseCart'
    this.mixer = new AnimationMixer(this.mesh)
    for (const clip of prepared.userData.animations) this.mixer.clipAction(clip).setLoop(LoopRepeat, Infinity).play()
  }

  update(dt) {
    this.mixer.update(dt)
  }

  end() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.mesh)
  }
}
