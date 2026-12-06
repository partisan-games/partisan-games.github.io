import { loadedModel } from '/core3d/assets/models.js'

const barrier = (folder, size) => ({ file: `props/${folder}/model.glb`, size, fitVisible: true, receiveShadow: true })

/** The concrete road barriers, each `size` metres from its ground to its top. */
export const barriers = {
  concrete: { name: 'Betonska barijera', model: barrier('concrete-barrier', 1.11) },
  worn: { name: 'Stara betonska barijera', model: barrier('worn-concrete-barrier', 1.05) },
}

/** A barrier of `kind`, one of `barriers`, standing on the ground at its middle. */
export default class Barrier {
  constructor(kind) {
    this.mesh = loadedModel(barriers[kind].model).clone(true)
  }
}
