import { mg34 } from '/core3d/actor/weaponModels.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { gunner } from './GermanMachineGunner.js'

/** The same SS gunner in the levels of 1941, before the MG 42, with the MG 34 that came before it. */
export const description = armedWith(gunner, mg34)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
