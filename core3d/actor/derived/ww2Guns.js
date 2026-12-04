import { loadedModel } from '/core3d/assets/models.js'

/**
 * The guns of the Second World War the project has models of and no game uses yet, each one model, without its crew.
 * The Flak 18 is modelled in metres, ready to fire on its cross mount, so its `size` is its own height; it is turned to
 * have its barrel ahead, along -z.
 */
export const guns = {
  'flak-18': { name: 'Flak 18', model: { file: 'weapon/cannon/flak-18/model.glb', size: 2.504, angle: Math.PI / 2, fitVisible: true,
    mergeStill: true } },
  // its barrel, 2.12 m long, gives its size; its file has the barrel along -x
  'skoda-149': { name: 'Škoda 149 mm', model: { file: 'weapon/cannon/skoda-149/model.glb', size: 1.66, angle: -Math.PI / 2,
    fitVisible: true, mergeStill: true } },
}

export const models = Object.values(guns).map(({ model }) => model)

/** A gun as it stands ready to fire on the ground. */
export default class Gun {
  constructor(model) {
    this.mesh = loadedModel(model).clone(true)
  }
}
