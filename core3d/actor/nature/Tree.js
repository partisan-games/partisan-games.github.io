import { loadedModel } from '/core3d/assets/models.js'

/** Trees of the countryside, each its model at its real `size`, its height in metres; no part of a tree moves. */
export const trees = {
  linden: { name: 'Lipa', model: { file: 'nature/trees/linden.glb', size: 12, fitVisible: true, mergeStill: true } },
  oak: { name: 'Hrast', model: { file: 'nature/trees/oak.glb', size: 10, fitVisible: true, mergeStill: true } },
  'burnt-oak': { name: 'Nagoreli hrast', model: { file: 'nature/trees/burnt-oak.glb', size: 7, fitVisible: true, mergeStill: true } },
  'willow-15': { name: 'Vitka vrba', model: { file: 'nature/trees/willow-15/model.glb', scale: 1, mergeStill: true } },
  'willow-04': { name: 'Niska vrba', model: { file: 'nature/trees/willow-04/model.glb', scale: 1, mergeStill: true } },
  'willow-06': { name: 'Visoka vrba', model: { file: 'nature/trees/willow-06/model.glb', scale: 1, mergeStill: true } },
  'willow-11': { name: 'Razgranata vrba', model: { file: 'nature/trees/willow-11/model.glb', scale: 1, mergeStill: true } },
}

/** The weeping willows, each its own shape, for a bank to plant them by turns. */
export const willows = Object.keys(trees).filter(kind => kind.startsWith('willow'))

/** What to load; a game awaits requestModels(models) before it plants a tree. */
export const models = Object.values(trees).map(({ model }) => model)

/** A tree of `kind`, one of `trees`, standing on the ground at its trunk. */
export default class Tree {
  constructor(kind) {
    this.kind = kind
    this.mesh = loadedModel(trees[kind].model).clone(true)
    // a toon scene's outline would draw each leaf card whole, as a black patch, for it knows no cut-out
    this.mesh.traverse(part => {
      if (part.material?.alphaTest) part.material.userData.outlineParameters = { visible: false }
    })
  }
}
