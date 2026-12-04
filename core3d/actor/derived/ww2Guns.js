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
  // the German field gun of 1896, rebuilt in 1904, which Bulgaria still had; its barrel, 2.08 m long, gives its size, and
  // its file has the barrel along +z
  'fk-96': { name: '7,7 cm FK 96', model: { file: 'weapon/cannon/fk-96/model.glb', size: 1.79, angle: Math.PI, fitVisible: true,
    mergeStill: true } },
  // the M1A1 pack howitzer on its M8 carriage, 3.68 m long, which the file names by its later name, M116
  'm1a1-howitzer': { name: 'M1A1 haubica', model: { file: 'weapon/cannon/m116-howitzer/model.glb', size: .986, fitVisible: true,
    mergeStill: true } },
  // modelled in metres, as the next one
  'flakvierling-38': { name: 'Flakvierling 38', model: { file: 'weapon/cannon/flakvierling-38/model.glb', size: 2.426,
    fitVisible: true, mergeStill: true } },
  // its file has the barrel along +z
  'flak-88': { name: 'Flak 88', model: { file: 'weapon/cannon/flak-88/model.glb', size: 2.305, angle: Math.PI, fitVisible: true,
    mergeStill: true } },
}

export const models = Object.values(guns).map(({ model }) => model)

/** A gun as it stands ready to fire on the ground. */
export default class Gun {
  constructor(model) {
    this.mesh = loadedModel(model).clone(true)
  }
}
