import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { accessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import { salute } from '/core3d/actor/characters/salute.js'
import { description as naziOfficer } from '/core3d/actor/derived/ww2/NaziOfficer.js'
import { models as partisanCapModels, wearPartisanCap } from '/core3d/actor/derived/ww2/PartisanCap.js'

// Tito, on the SS officer's figure: as marshal in 1944, and as commander in 1942 under the partisan cap

const bareHandsClips = { ...bareHandClips, ...salute }

export const tito1944Face = { 'mat_16-2d135560.jpg': 'marsal-tito/textures/head-v2.webp' }
export const tito1943Face = { 'mat_16-2d135560.jpg': 'marsal-tito/textures/head-1943.webp' }
export const marshal1944 = { insignia: {
  rightCollar: 'marsal-tito/textures/collar.webp',
  leftCollar: 'marsal-tito/textures/collar-left.webp',
  sleeve: 'marsal-tito/textures/no-badge.webp',
  leftShoulder: 'marsal-tito/textures/shoulder.webp',
  rightShoulder: 'marsal-tito/textures/shoulder.webp',
  capBand: 'marsal-tito/textures/cap-laurel.webp',
  capBandSide: 'marsal-tito/textures/cap-red-band.webp',
  capBadge: 'marsal-tito/textures/cap-badge.webp',
  leftCuff: 'marsal-tito/textures/cuff.webp',
  rightCuff: 'marsal-tito/textures/cuff.webp',
} }
const tito1944Maps = {
  'mat_0-2cefef40.jpg': 'marsal-tito/textures/cap-base.webp',
  'mat_7-2cefef40.jpg': 'marsal-tito/textures/cap-base.webp',
  'mat_13-2cefef40.jpg': 'marsal-tito/textures/cap-base.webp',
  'mat_1-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_3-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_4-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_14-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_12-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_11-color_0.467440-0.467440-0.467440.jpg': 'marsal-tito/textures/cloth.webp',
}
export const marshalCoat = ['mat_12-2d1357e0.jpg']
export const marshalCap = ['mat_0-2cefef40.jpg']
const marshalInsignia = [
  { place: 'rightCollar', on: marshalCoat,
    at: [-.046, .81, -.17], facing: [-.595, .731, -.334], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'leftCollar', on: marshalCoat,
    at: [-.048, .816, .164], facing: [-.644, .734, .215], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'leftShoulder', on: marshalCoat,
    at: [.048, .83, .265], facing: [0, 1, 0], up: [0, 0, 1], width: .06, height: .14, depth: .04 },
  { place: 'rightShoulder', on: marshalCoat,
    at: [.048, .83, -.265], facing: [0, 1, 0], up: [0, 0, -1], width: .06, height: .14, depth: .04 },
  { place: 'capBand', on: marshalCap,
    at: [-.11, 1.098, 0], facing: [-1, .1, 0], up: [0, 1, 0], width: .23, height: .075, depth: .055 },
  { place: 'capBandSide', on: marshalCap,
    at: [0, 1.095, .105], facing: [0, 0, 1], up: [0, 1, 0], width: .24, height: .06, depth: .035 },
  { place: 'capBandSide', on: marshalCap,
    at: [0, 1.095, -.105], facing: [0, 0, -1], up: [0, 1, 0], width: .24, height: .06, depth: .035 },
  { place: 'capBandSide', on: marshalCap,
    at: [.13, 1.095, 0], facing: [1, 0, 0], up: [0, 1, 0], width: .21, height: .06, depth: .035 },
  { place: 'capBadge', on: marshalCap,
    at: [-.14, 1.162, 0], facing: [-1, 0, 0], up: [0, 1, 0], width: .085, height: .065, depth: .035 },
  { place: 'leftCuff', on: marshalCoat,
    at: [-.13, .14, .51], facing: [-1, 0, 0], up: [0, .6, -1], width: .095, height: .1, depth: .055 },
  { place: 'rightCuff', on: marshalCoat,
    at: [-.13, .14, -.51], facing: [-1, 0, 0], up: [0, .6, 1], width: .095, height: .1, depth: .055 },
]
export const marshalLowpolyDressOf = soldierDress({
  ...tito1944Maps,
  'mat_2-33911f20.jpg': 'nazi-officer/33911f20.webp',
  'mat_9-2cf00a20.jpg': 'nazi-officer/2cf00a20.webp',
  'mat_17-27d6dde0.jpg': 'nazi-officer/27d6dde0.webp',
}, { insignia: marshalInsignia })
export const commander1942 = { insignia: {} }
const commanderMaps = {
  ...tito1944Maps,
  ...Object.fromEntries(Object.keys(tito1944Maps).filter(name => name.includes('2d1357e0')).map(name =>
    [name, 'marsal-tito/commander-1942/coat.webp'])),
  'mat_11-color_0.467440-0.467440-0.467440.jpg': 'marsal-tito/commander-1942/cloth.webp',
  'mat_2-33911f20.jpg': 'nazi-officer/33911f20.webp',
  'mat_9-2cf00a20.jpg': 'nazi-officer/2cf00a20.webp',
  'mat_17-27d6dde0.jpg': 'nazi-officer/27d6dde0.webp',
}
const commanderClothesOf = soldierDress(commanderMaps, {
  insignia: marshalInsignia.filter(({ on }) => on === marshalCoat), takenOff: marshalCap,
})
export const commanderCapSeat = { look: 'peko', fit: .95, sink: .08, shift: { size: .78, up: -.083, forward: .016 } }
/** The commander's partisan cap, an accessory, as the catalogue takes it off and puts it back. */
export const commanderCap = accessory('kapa', 'Kapa', partisanCapModels, mesh => wearPartisanCap(mesh, commanderCapSeat))
export const commanderDressOf = ({ unit = commander1942, face = tito1943Face } = {}) => {
  const clothes = commanderClothesOf({ unit, face })
  return mesh => {
    clothes(mesh)
    wearAccessory(mesh, commanderCap)
  }
}
export const commanderUniform = { name: 'Komandantska bluza i partizanska kapa · 1942', army: 'Partizani', branch: 'Vrhovni štab',
  period: '1942', note: 'Prema Jajcu i Foči 1942; sivomaslinasto-smeđa boja je rekonstrukcija prema crno-belim uzorima. Kroj prilagođen postojećem modelu; bez kasnijih maršalskih oznaka.',
  reference: { title: 'Jajce i Foča 1942', href: '../docs/references/ww2-yu/tito/README.md#komandant-1942' } }
const marshalLowpolyClips = { ...bareHandsClips, hit: 'Hit Reaction' }
export const marshalLowpolyModel = { ...naziOfficer.model,
  file: 'marsal-tito/model.fbx', size: 1.8, animDict: marshalLowpolyClips }
export const marshalLowpolyUniform = { name: 'Maršalska bluza · 1944', army: 'Partizani', branch: 'NOVJ', period: '1944',
  note: 'Stilizovan nizakopoligonalni model prema portretima i muzejskoj uniformi; nasleđeni detalji kroja su prilagođeni.',
  reference: { title: 'Portreti i uniforma', href: '../docs/references/ww2-yu/tito/README.md' } }
export const marshalLowpolyModule = {
  models: [marshalLowpolyModel, ...partisanCapModels],
  description: { ...naziOfficer, model: marshalLowpolyModel, animDict: marshalLowpolyClips,
    uniform: marshalLowpolyUniform, firearm: undefined, rightHandWeapon: undefined, twoHandedWeapon: undefined,
    attackSound: undefined, unarmed: undefined },
}

/** Tito as commander in 1942, bare-handed: the look the Bihać of 1942 shows (owner). */
export const commander = { ...marshalLowpolyModule.description, uniform: commanderUniform }
