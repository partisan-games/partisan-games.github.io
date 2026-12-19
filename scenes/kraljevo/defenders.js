import { faces as lowpolyFaces, dressOf, grenadier } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { description as machineGun } from '/core3d/actor/derived/ww2/GermanMachineGunnerMG34.js'
import { description as ss } from '/core3d/actor/derived/ww2/SSSoldier.js'
import { prinzEugen } from '/core3d/actor/derived/ww2/ssUnits.js'
import { mosinNagant } from '/core3d/actor/weaponModels.js'
import kraljevoFighter from './fighterClips.js'

const fighters = [
  ['machineGun', kraljevoFighter(machineGun)],
  ['rifle', kraljevoFighter({ ...grenadier, twoHandedWeapon: mosinNagant }, { idle: 'Rifle Idle', run: 'Rifle Run' })],
  ['ss', kraljevoFighter({ ...ss, twoHandedWeapon: mosinNagant }, { idle: 'Rifle Idle' })],
]
const model = { ...grenadier.model,
  animDict: { clips: [...new Set(fighters.flatMap(([, { animDict }]) => Object.values(animDict).flat()))] } }

// Load and prepare one body with the collected clips. Each role keeps its weapon and combat settings.
export const defenders = Object.fromEntries(fighters.map(([role, description]) => [role, { ...description, model }]))
defenders.grenadier = defenders.rifle
export const throwClip = grenadier.animDict.throw

// The field uniform fits the low-poly mesh. Reuse the SS collar patches on it in place of the army's badges.
const ssUniform = { insignia: { ...prinzEugen.insignia, breast: '', leftCollar: 'insignia/plain-collar-patch.webp' } }
const faces = [lowpolyFaces.angular, lowpolyFaces.narrow, lowpolyFaces.older, undefined, lowpolyFaces.young]
const facesFor = unit => faces.map(face => dressOf({ unit, face }))
const armyFaces = facesFor()
const ssFaces = facesFor(ssUniform)
const dresses = new Map([[defenders.rifle, armyFaces], [defenders.machineGun, ssFaces],
  [defenders.ss, ssFaces]])

/** All roles share a body, so the face order continues when the next post changes role. */
export function defenderFaces() {
  let next = 0
  return description => ({ ...description, dress: dresses.get(description)[next++ % faces.length] })
}
