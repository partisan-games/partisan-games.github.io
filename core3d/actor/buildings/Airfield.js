import { loadedModel } from '/core3d/assets/models.js'

const airfield = (folder, size) => ({ file: `building/airfield/${folder}/model.glb`, size, fitVisible: true, receiveShadow: true })

/** The buildings and gear of a wartime airfield, each `size` metres from its ground to its top. */
export const airfieldThings = {
  'arched-hangar': { name: 'Lučni hangar', model: airfield('arched-hangar', 12) },
  't2-hangar': { name: 'Hangar sa krovom na dve vode', model: airfield('t2-hangar', 14) },
  'field-shelter': { name: 'Poljsko sklonište', model: airfield('field-shelter', 5) },
  'jerry-can': { name: 'Kanister', model: airfield('jerry-can', .47) },
}

/** A thing of `kind`, one of `airfieldThings`, standing on the ground at its middle. */
export default class Airfield {
  constructor(kind) {
    this.mesh = loadedModel(airfieldThings[kind].model).clone(true)
  }
}
