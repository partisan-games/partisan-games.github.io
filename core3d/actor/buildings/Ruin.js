import { loadedModel } from '/core3d/assets/models.js'

const ruin = (folder, size) => ({ file: `building/ruins/${folder}/model.glb`, size, fitVisible: true, receiveShadow: true })

/** Ruins in reserve, not yet in a game, each `size` metres from its ground to its broken top. */
export const ruins = {
  'plastered-wall': { name: 'Omalterisani zid', model: ruin('plastered-wall', 3.5) },
  'concrete-shell': { name: 'Betonska ruševina', model: ruin('concrete-shell', 3.5) },
  // the characteristic Yugoslav house (owner)
  'single-floor-house': { name: 'Oštećena prizemnica', model: ruin('single-floor-house', 4.5) },
  'stone-tower': { name: 'Kamena kula', model: ruin('stone-tower', 12) },
  'bombed-farm': { name: 'Bombardovana seoska kuća', model: ruin('bombed-farm', 5.1) },
}

/** A ruin of `kind`, one of `ruins`, standing on the ground at its middle. */
export default class Ruin {
  constructor(kind) {
    this.mesh = loadedModel(ruins[kind].model).clone(true)
  }
}
