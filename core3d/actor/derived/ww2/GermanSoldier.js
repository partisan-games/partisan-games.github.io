import { rifle } from '/core3d/actor/weaponModels.js'
import { germanMountain } from '/core/actor/uniforms.js'
import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { mountainTroops } from './heerUnits.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'

const animDict = {
  idle: 'Rifle Aiming Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run Aim',
  attack: 'Firing Rifle',
  crouchAttack: 'Fire Rifle Crouch',
  // a hit and a fall of their own, so the German rifleman does not react as every other soldier: a short flinch, his
  // rifle kept aimed, as he fights on (owner, 2026-12-02)
  hit: 'Rifle Hit Flinch',
  // as he waits behind cover in Drvar
  crouch: 'Crouching Idle',
  dead: 'Rifle Death',
}

/** The clips of the same rifleman fighting from cover, as Drvar's view of him plays them. */
export const coverClips = { run: 'Rifle Run', crouch: animDict.crouch, aim: animDict.idle, attack: animDict.attack, dead: 'Dying' }

const file = { file: 'german-soldier/model.fbx', angle: Math.PI, prefix: 'character/soldier/', size: 1.8 }
/** The German rifleman with his clips as a character; a game loads only the clips it plays. */
export const meshModel = { ...file, animDict }
/** The same rifleman with only the clips of his fight from cover. */
export const coverModel = { ...file, animDict: coverClips }

/** His whole picture in his `cloth` with his `face`, of the pixel art of his folder: cloth, face and gear are one. */
const picture = (cloth, face) => ({ TexMap: `german-soldier/german-soldier-pixel-art/uniform-${cloth}${face}.webp` })

/**
 * The faces a level can give him (owner, 2026-12-03), each drawn on every picture of his: his stern one, which he has
 * unless a level gives him another, and the same with short dark hair.
 */
export const riflemanFaces = { stern: '', hair: '-hair' }

/**
 * The badges of the army on his field uniform (owner, 2026-12-03), each at its place, a unit's own coming with the level
 * that needs them: the eagle on his right breast, between the strap and the buttons, the double braids on both points of his
 * collar; and the places of a unit's own, of none of the army's, on his right sleeve, a third of the way from shoulder to
 * elbow, and on the left side of his cap's crown; as measured on his model, which faces +y, up +x.
 */
const insignia = [
  { place: 'breast', picture: 'insignia/heer-breast-eagle.webp', on: ['TexMap'],
    at: [.745, -.03, -.08], facing: [.4, .85, -.25], up: [1, 0, 0], width: .095, height: .057, depth: .03 },
  { place: 'rightCollar', picture: 'insignia/heer-collar-litzen.webp', on: ['TexMap'],
    at: [.86, -.068, -.08], facing: [.1, .8, -.6], up: [1, 0, 0], width: .065, height: .035, depth: .02 },
  { place: 'leftCollar', picture: 'insignia/heer-collar-litzen.webp', on: ['TexMap'],
    at: [.86, -.068, .08], facing: [.1, .8, .6], up: [1, 0, 0], width: .065, height: .035, depth: .02 },
  { place: 'sleeve', on: ['TexMap'],
    at: [.726, -.162, -.386], facing: [.42, -.21, -.88], up: [.81, 0, .59], width: .07, height: .088, depth: .03 },
  { place: 'cap', on: ['TexMap'],
    at: [1.195, -.06, .101], facing: [0, 0, 1], up: [1, 0, 0], width: .055, height: .04, depth: .02 },
]

/** The German rifleman's figures in his pixel art `cloth` with its badges, by his `unit` and `face`, each made once. */
function riflemanDress(cloth, badges) {
  const ofFace = new Map()
  return ({ unit, face = riflemanFaces.stern } = {}) => {
    if (!ofFace.has(face)) ofFace.set(face, soldierDress(picture(cloth, face), { insignia: badges }))
    return ofFace.get(face)({ unit })
  }
}

/** His figure in his cloth in the canonical feldgrau, RAL 6006. */
export const dressRiflemanOf = riflemanDress('feldgrau', insignia)

/**
 * His figure with his tunic as a smock in the army's splinter pattern over his feldgrau trousers (owner, 2026-12-03):
 * the smock bore no badges, his cap still its unit's.
 */
export const dressRiflemanSplinterOf = riflemanDress('splittertarn', insignia.filter(({ place }) => place === 'cap'))

/**
 * His figure in the army's tropical drill, as the 92nd Grenadier Regiment in Yugoslavia (owner, 2026-12-03), with the
 * army's badges in its tropical colours and his unit's own as they are.
 */
export const dressRiflemanTropicalOf = riflemanDress('tropical',
  insignia.map(badge => badge.picture ? { ...badge, picture: badge.picture.replace(/\.webp$/, '-tropical.webp') } : badge))

/**
 * His figure with the badges of the mountain troops and his face with hair, his mountain cap on: the first look of the
 * catalog and so his in the games (owner, 2026-12-03).
 */
export const dress = dressRiflemanOf({ unit: mountainTroops, face: riflemanFaces.hair })

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'kar98k', uniform: germanMountain, model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: 'rifle.mp3', dress }

/** The same rifleman with stick grenades. */
export const grenadier = withGrenades(description, 'stick')
