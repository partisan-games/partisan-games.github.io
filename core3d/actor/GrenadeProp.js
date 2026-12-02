import { Box3, Group } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { grenadeModels } from './GrenadeModel.js'

export const models = Object.values(grenadeModels)

/** A hand grenade of `grenadeModels` on its own, as a game loads it, standing still on the ground. */
export default class GrenadeProp {
  constructor(kind) {
    const grenade = loadedModel(grenadeModels[kind]).clone()
    this.mesh = new Group().add(grenade)
    this.mesh.position.y = -new Box3().setFromObject(grenade).min.y
  }
}
