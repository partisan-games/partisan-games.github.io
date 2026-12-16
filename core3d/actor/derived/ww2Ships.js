import { loadedModel } from '/core3d/assets/models.js'

/**
 * A ship's model at its real length: `size` is the height that gives it, as the loader scales by height. The U-boat has
 * its bow along +z in the file, so it is turned to have it ahead, along -z.
 */
const model = (file, size) => ({ file, size, angle: Math.PI, fitVisible: true })

/**
 * The ships of the Second World War the project has models of and no game uses yet, each one model. The U-boat is as
 * long as a Type VII, the most common one, 67.1 m.
 */
export const ships = {
  'u-boot': { name: 'U-boot', length: 67.1, model: model('ship/submarine-u-boat/model.fbx', 13.48) },
  // an Artilleriefährprahm, the gun lighter built on the hull of the MFP type A, 47 m long
  'mfp-af': { name: 'MFP (AF)', length: 47, model: model('ship/mfp-af/model.glb', 15.03) },
}

export const models = Object.values(ships).map(({ model }) => model)

/** A ship as it lies on the water, which the catalog's ground stands for. */
export default class Ship {
  constructor(model) {
    this.mesh = loadedModel(model).clone(true)
  }
}
