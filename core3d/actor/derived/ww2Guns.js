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
  // the German light field howitzer of 1942, 1.82 m tall (quartermastersection.com), from a print STL with its barrel
  // along +z
  'lefh-18-40': { name: '10,5 cm leFH 18/40', model: { file: 'weapon/cannon/lefh-18-40/model.glb', size: 1.82,
    angle: Math.PI, fitVisible: true, mergeStill: true } },
  // the Soviet 50 mm company mortar, a print STL in millimetres whose barrel, 0.78 m, gives its scale; it fires
  // towards +z of its file
  // the Soviet Maxim M1910 on its Sokolov wheeled mount with shield, from a print STL with its barrel along -z; the
  // gun, 1.107 m long, gives its size
  'maxim-1910': { name: 'Maxim M1910', model: { file: 'weapon/cannon/maxim-1910/model.glb', size: .746, fitVisible: true,
    mergeStill: true } },
  'rm-38': { name: '50 mm minobacač RM-38', model: { file: 'weapon/mortar-rm-38/model.glb', scale: .047, angle: Math.PI,
    mergeStill: true } },
  // the Italian 65 mm mountain gun of 1913, the infantry gun of Italian divisions, from a print STL at 1:56,
  // whose scale gives its height; its file has the barrel along -x
  'cannone-65-17': { name: '65/17 brdski top', model: { file: 'weapon/cannon/cannone-65-17/model.glb', size: 1.12,
    angle: -Math.PI / 2, fitVisible: true, mergeStill: true } },
  // the US heavy anti-aircraft gun, never in Yugoslavia, near metres in its file with the barrel along +z; its size
  // makes it 7.4 m long, as the real one
  'm1-120mm': { name: '120 mm M1', model: { file: 'weapon/cannon/m1-120mm/model.glb', size: 2.32, angle: Math.PI,
    fitVisible: true, mergeStill: true } },
  // its file has the barrel along +z
  'flak-88': { name: 'Flak 88', model: { file: 'weapon/cannon/flak-88/model.glb', size: 2.305, angle: Math.PI, fitVisible: true,
    mergeStill: true } },
  // the US 3-inch anti-tank gun, 1.62 m tall, from a print STL with its barrel along +x
  'm5-3-inch': { name: '3-inch M5', model: { file: 'weapon/cannon/m5-3-inch/model.glb', size: 1.62, angle: Math.PI / 2,
    fitVisible: true, mergeStill: true } },
  // the German 50 mm anti-tank gun, its barrel along -z; its barrel, 3.175 m long with the muzzle brake (L/63.5,
  // de.wikipedia.org/wiki/5-cm-PaK_38), gives its size, as its length and width do within 5 %
  'pak-38': { name: '5 cm PaK 38', model: { file: 'weapon/cannon/pak-38/model.glb', size: 1.21, fitVisible: true,
    mergeStill: true } },
  // the US 155 mm howitzer M1, from a print STL with its barrel along +z; the model stands ready to fire, but its size is
  // the only height the source gives, 1.8 m on the march
  'm1-155mm-howitzer-lowpoly': { name: '155 mm M1 haubica lowpoly',
    model: { file: 'weapon/cannon/m1-155mm-howitzer-lowpoly/model.glb', size: 1.8, catalogId: 'm1-155mm-howitzer-lowpoly',
      angle: Math.PI, fitVisible: true, mergeStill: true } },
  // the single 2 cm Flak 38 on its cross mount, its barrel raised, from two print STLs with the barrel along +z: a 1:72
  // print, whose scale gives its height, and RKX Miniatures' 28 mm print, taken as 1:56
  'flak-38': { name: 'Flak 38', model: { file: 'weapon/cannon/flak-38/model.glb', size: 2.1, angle: Math.PI,
    fitVisible: true, mergeStill: true } },
  'flak-38-2': { name: 'Flak 38 (2)', model: { file: 'weapon/cannon/flak-38-2/model.glb', size: 1.665, angle: Math.PI,
    fitVisible: true, mergeStill: true } },
}

export const models = Object.values(guns).map(({ model }) => model)

/** A gun as it stands ready to fire on the ground. */
export default class Gun {
  constructor(model, physical) {
    this.mesh = loadedModel(model).clone(true)
    this.physical = physical
  }
}
