import { description as partisan } from '/core3d/actor/derived/ww2/Partisan.js'
import { description as sava } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { nikoletina } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { description as chetnik } from '/core3d/actor/derived/ww2/Chetnik.js'
import { description as chetnikGunner } from '/core3d/actor/derived/ww2/ChetnikSubara.js'
import { milkaWithGrenade, wornModels } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { rifle } from '/core3d/actor/weaponModels.js'
import { dressedAs, figureOf } from '/core3d/actor/looks/lookBook.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import kraljevoFighter from './fighterClips.js'

// the light Kar98k, the lightest rifle, in every hand (owner, 2026-12-20)
const rifleman = description => kraljevoFighter({ ...description, twoHandedWeapon: rifle })
// the light Kar98k in place of the Berthier, which no game shows (owner, 2026-12-20)
const withKar98k = description => ({ ...armedWith(description, rifle), model: description.model })
const partisanTextures = new Map()

function dressPartisan(description, character, look, face) {
  const { outfit, dress } = figureOf(character, look, { face })
  return { ...description, dress(mesh) {
    dressFighter(mesh, outfit, partisanTextures)
    dress?.(mesh, partisanTextures)
  } }
}

const chetnikRifle = rifleman(chetnik)
const chetnikMachineGun = kraljevoFighter(chetnikGunner)

const partisanRifle = rifleman(partisan)
const partisanKar98k = { ...withKar98k(partisanRifle), body: undefined }
const savaRifle = rifleman(sava)
const savaKar98k = withKar98k(savaRifle)
const nikoletinaRifle = rifleman({ ...partisan, body: undefined,
  model: { ...nikoletina.model, animDict: partisan.animDict } })
const milka = milkaWithGrenade('stick', { around: -1.265, above: .05 })
const partisanWoman = rifleman(milka.description)

/** The insurgents behind their parapet as the attack begins, either side of the tank. */
export const formation = [
  { description: dressPartisan(partisanRifle, 'koca', 'pixel-art'), x: 3, z: -40 },
  { description: dressPartisan(partisanKar98k, 'koca', 'strelac', 'portret-1943'), x: -3, z: -40 },
  { description: dressPartisan(savaRifle, 'sava', 'smb-dzepovi'), x: 5.5, z: -40 },
  { description: dressedAs(chetnikRifle, 'chetnikRifleman'), x: -5.5, z: -40 },
  { description: dressedAs(chetnikMachineGun, 'chetnikGunner'), x: 2.5, z: -41 },
  { description: partisanWoman, x: -2.5, z: -41 },
  { description: dressPartisan(savaKar98k, 'sava', 'smedji', 'osnovno'), x: 8, z: -40 },
  { description: dressPartisan(nikoletinaRifle, 'nikoletina', 'siva-pixel-art'), x: 10.5, z: -40 },
  { description: dressedAs(chetnikRifle, 'chetnikRifleman', 'original', { face: 'mladji' }), x: -8, z: -40 },
  { description: dressedAs(chetnikMachineGun, 'chetnikGunner', 'original', { face: 'ostrije' }), x: -10.5, z: -40 },
]

export const insurgentModels = [...modelsOf(formation.map(({ description }) => description)), ...wornModels([milka])]
