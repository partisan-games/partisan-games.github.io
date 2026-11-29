import * as THREE from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { palmOf } from './TwoHandedGrip.js'

const scale = new THREE.Vector3()

/**
 * The grenade of a `GrenadeHand` in the right hand of its thrower's Mixamo `figure` while he throws it, from the start
 * of his throw until it leaves his hand, so it does not appear from nowhere when it flies; `model` is one of
 * `grenadeModels`, which a game loads first. It only reads the hand.
 */
export default class GrenadeInHand {
  constructor(holder, figure, model) {
    this.holder = holder
    this.hand = figure.getObjectByName('mixamorigRightHand')
    figure.updateMatrixWorld(true)
    // a group, so the model keeps the scale that gives it its size
    this.held = new THREE.Group().add(loadedModel(model).clone())
    this.held.position.copy(palmOf(figure, this.hand, 'Right'))
    this.held.visible = false
    this.hand.add(this.held)
  }

  update() {
    const { holder, held } = this
    held.visible = holder.thrower.alive && holder.thrower.swing?.kind === 'special' && !holder.released
      && !holder.grenade.active
    // at its own size, whatever the scale of the bones
    if (held.visible) held.scale.setScalar(1 / this.hand.getWorldScale(scale).x)
  }

  end() {
    this.held.removeFromParent()
  }
}
