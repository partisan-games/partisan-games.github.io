import { loadedModel } from '/core3d/assets/models.js'

/** The supplied sandbag walls, each in metres, resting on the ground at its middle, along X. */
export const sandbagWalls = {
  straight: { name: 'Zid od džakova', model: { file: 'props/sandbag-walls/straight.glb', scale: 1, receiveShadow: true } },
  arc: { name: 'Luk od džakova', model: { file: 'props/sandbag-walls/arc.glb', scale: 1, receiveShadow: true } },
  'arc-stepped': { name: 'Stepenasti luk džakova', model: { file: 'props/sandbag-walls/arc-stepped.glb', scale: 1, receiveShadow: true } },
}

export const models = Object.values(sandbagWalls).map(({ model }) => model)

/** A sandbag wall of `kind` of `sandbagWalls`. */
export default class SandbagWalls {
  constructor(kind = 'straight') {
    this.mesh = loadedModel(sandbagWalls[kind].model).clone(true)
    this.mesh.name = 'SandbagWall'
  }
}
