import { Box3, Group } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { grenadeModels } from './GrenadeModel.js'

export const models = Object.values(grenadeModels)

/** A hand grenade on its own, its `model` one of `grenadeModels` or another, as a game loads it, standing still on the ground. */
export default class GrenadeProp {
  constructor(model) {
    const grenade = loadedModel(model).clone()
    this.mesh = new Group().add(grenade)
    this.mesh.position.y = -new Box3().setFromObject(grenade).min.y
  }
}
