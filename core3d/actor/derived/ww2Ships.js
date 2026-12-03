import { loadedModel } from '/core3d/assets/models.js'

/**
 * A ship's model at its real length: `size` is the height that gives it, as the loader scales by height. Both U-boats
 * have their bow along +z in the file, so they are turned to have it ahead, along -z.
 */
const model = (file, size) => ({ file, size, angle: Math.PI, fitVisible: true })

/**
 * The ships of the Second World War the project has models of and no game uses yet, each one model. The first U-boat
 * is as long as a Type VII, the most common one, 67.1 m; the Type XXIX-H, a design of 1944 that was never built, 52 m.
 */
export const ships = {
  'u-boot': { name: 'U-boot', length: 67.1, model: model('ship/submarine-u-boat/model.fbx', 13.48) },
  'u-boot-xxix-h': { name: 'U-boot XXIX-H', length: 52, model: model('ship/u-boot-xxix-h/model.glb', 15.32) },
}

export const models = Object.values(ships).map(({ model }) => model)

/** A ship as it lies on the water, which the catalog's ground stands for. */
export default class Ship {
  constructor(model) {
    this.mesh = loadedModel(model).clone(true)
  }
}
