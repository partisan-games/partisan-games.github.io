import { mg34 } from '/core3d/actor/weaponModels.js'
import { description as later, meshModel } from './GermanMachineGunner.js'

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, mg34]

/** The same SS gunner in the levels of 1941, before the MG 42, with the MG 34 that came before it. */
export const description = { ...later, firearm: 'mg34', twoHandedWeapon: mg34 }
