import { loadedModel } from '/core3d/assets/models.js'

export const monument = { file: 'building/monument/milutin.glb', catalogId: 'kraljevo-milutin', scale: 1, receiveShadow: true }

export const models = [monument]

export default class Milutin {
  constructor() {
    this.mesh = loadedModel(monument).clone(true)
    this.mesh.name = 'Milutin'
  }
}
