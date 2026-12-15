import { AnimationMixer, LoopRepeat } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * A heavy farm horse, for a peasant cart: 722 triangles and one walk, its picture with the shading painted in, so it
 * takes no light. `size` is the top of its raised head in metres; `angle` turns it to face -z, as the vehicles do.
 */
export const horse = { name: 'Konj', model: { file: 'animal/horse/model.glb', size: 2.2, angle: Math.PI } }

export const models = [horse.model]

/** Metres the horse's middle stands above the ground when it lies on its side. */
const lyingHeight = .4

/** A horse walking on the spot, its walk repeated for as long as it stands; a fallen one lies on its side, still. */
export default class Horse {
  constructor() {
    const prepared = loadedModel(horse.model)
    this.mesh = clone(prepared)
    this.mesh.name = 'Horse'
    this.mixer = new AnimationMixer(this.mesh)
    const [walk] = prepared.userData.animations
    this.walk = this.mixer.clipAction(walk).setLoop(LoopRepeat, Infinity).play()
    this.lying = false
  }

  /** It falls on its side where it stands, and walks no more. */
  lie() {
    this.lying = true
    this.mesh.rotation.z = Math.PI / 2
    this.mesh.position.y = lyingHeight
  }

  update(dt) {
    if (!this.lying) this.mixer.update(dt)
  }

  end() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.mesh)
  }
}
