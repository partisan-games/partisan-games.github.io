import { description as basePartisan, partisanOutfits } from './Partisan.js'
import { description as resistance } from './ResistanceFighter.js'
import { description as soviet } from './SovietPartisan.js'
import { dressNikoletinaNavy } from './nikoletinaLook.js'
import { partisanMixed } from '/core/actor/uniforms.js'
import { description as simple } from './PartisanLowpoly.js'
import { berthier as berthierModel, mg42, mp40 as mp40Model, rifle as rifleModel } from '/core3d/actor/weaponModels.js'

const size = { fitVisible: true, size: 1.74 }
export const regular = { ...basePartisan.model, ...size, animDict: { walk: 'Rifle Walk', dead: 'Crouch Death' } }
export const resistanceFighterModel = { ...resistance.model, ...size, animDict: {} }
export const lowpoly = { ...simple.model, ...size, animDict: {} }

// the guns a partisan holds them as; another army's look names its own
const rifle = { model: rifleModel, rounds: 1, firearm: 'mauserM24' }
const berthier = { model: berthierModel, rounds: 1, firearm: 'berthier' }
const mg = { model: mg42, rounds: 3, firearm: 'mg42' }
const mp40 = { model: mp40Model, rounds: 3, firearm: 'mp40' }
export const infantryWeapons = { rifle, berthier, mg, mp40 }

/**
 * The clip a fighter at his post in a fort fires `weapon` of `infantryWeapons` by, always crouched: the one its gun
 * brings, as every character's (`armedWith`), else a rifleman's.
 */
export const crouchAttackOf = weapon => weapon.model.clips?.crouchAttack ?? 'Fire Rifle Crouch'

/** The model whose clips the fighters at their posts fire by, each gun's. */
export const riflemanModel = { ...soviet.model, ...size,
  animDict: Object.fromEntries(Object.entries(infantryWeapons).map(([name, weapon]) => [name, crouchAttackOf(weapon)])) }
export const infantryBody = { animDict: basePartisan.animDict, body: basePartisan.body }
// Material slots in the original soldier FBXs keep fabric, equipment and faces separate.
const shirt = 'mat_15-27374EA0.jpg', trousers = 'mat_9-27375500.jpg', face = 'mat_12-27374460.jpg'
const cap = 'mat_11-27373E00.jpg'
const indigo = 'resistance-fighter/indigo-work-shirt.jpg', wool = 'resistance-fighter/brown-wool-shirt.jpg', moustache = 'resistance-fighter/partisan-moustache.jpg'
const uniform = name => ({ ...partisanMixed, name })

export const variants = {
  strelac: { uniform: uniform('Jednobojna vunena bluza i braon pantalone, partizanska kapa'), name: 'Osnovna', model: regular, weapon: rifle, outfit: partisanOutfits.wool },
  smedji: { uniform: uniform('Braon bluza, tamne pantalone i partizanska kapa'), name: 'Brown uniform · Berthier', model: lowpoly, weapon: berthier, outfit: { 'army.green': 0x665541, avocado: 0x40372f } },
  mitraljezac: { uniform: uniform('Maslinasta bluza, teget pantalone i partizanska kapa'), name: 'Machine gunner', model: riflemanModel, weapon: mg, dress: dressNikoletinaNavy },
  vuna: { uniform: uniform('Braon vunena košulja i svetle pantalone'), name: 'Wool shirt · rifle', model: resistanceFighterModel, weapon: rifle, outfit: { [shirt]: wool, [trousers]: 0xc7ac82 } },
  indigo: { uniform: uniform('Plava košulja i radničke pantalone'), name: 'Blue shirt · moustache', model: resistanceFighterModel, weapon: berthier, portrait: 'moustache', outfit: { [shirt]: indigo, [face]: moustache } },
  zimski: { uniform: uniform('Tamnomaslinasta bluza i tamne pantalone, tamna kapa'), name: 'Dark olive uniform · machine gun', model: lowpoly, weapon: mg, hatColor: 0x343a27, outfit: { 'army.green': 0x3d422d, avocado: 0x303626 } },
  maslinasti: { uniform: uniform('Maslinasta bluza i tamne pantalone, partizanska kapa'), name: 'Olive uniform · MP40', model: lowpoly, weapon: mp40, outfit: { 'army.green': 0x4d5037, avocado: 0x777253 } },
  brkovi: { uniform: uniform('Radnička košulja, sive pantalone i siva kapa'), name: 'Grey cap · moustache', model: resistanceFighterModel, weapon: berthier, portrait: 'moustache', outfit: { [cap]: 0x8b9096, [trousers]: 0x858a93, [face]: moustache } },
  sivi: { uniform: uniform('Siva radnička košulja i tamne pantalone'), name: 'Grey shirt · MP40', model: resistanceFighterModel, weapon: mp40, outfit: { [shirt]: 0x89929a, [trousers]: 0x90999c } },
  oker: { uniform: uniform('Oker košulja, smeđe pantalone i kapa'), name: 'Ochre shirt · rifle', model: resistanceFighterModel, weapon: rifle, outfit: { [shirt]: 0xb29a69, [cap]: 0xa18b65, [trousers]: 0xc1af90 } },
  // the crowd that sees the Partisan train off at Oštrelj, each in his own clothes (owner, 2026-12-01)
  teget: { uniform: uniform('Teget košulja, smeđe pantalone i tamna kapa'), name: 'Navy shirt · rifle', model: resistanceFighterModel, weapon: rifle, outfit: { [shirt]: 0x3e4a5c, [trousers]: 0x6a5a45, [cap]: 0x34343a } },
  lan: { uniform: uniform('Lanena košulja i tamne pantalone'), name: 'Linen shirt · Berthier', model: resistanceFighterModel, weapon: berthier, outfit: { [shirt]: 0xcdc4ae, [trousers]: 0x4a4a4c } },
  ciglasti: { uniform: uniform('Crvenkastosmeđa košulja i sive pantalone'), name: 'Brick shirt · MP40', model: resistanceFighterModel, weapon: mp40, outfit: { [shirt]: 0x7a4334, [trousers]: 0x7e7d78 } },
  zelenkasti: { uniform: uniform('Zelenkasta košulja, braon pantalone i kapa'), name: 'Green shirt · rifle', model: resistanceFighterModel, weapon: rifle, portrait: 'moustache', outfit: { [shirt]: 0x5c6147, [trousers]: 0x6e5a44, [cap]: 0x4f513d, [face]: moustache } },
  sivomaslinasti: { uniform: uniform('Sivomaslinasta bluza i tamne pantalone, partizanska kapa'), name: 'Grey-olive uniform · rifle', model: lowpoly, weapon: rifle, outfit: { 'army.green': 0x5f5c4b, avocado: 0x45423a } },
  peskasti: { uniform: uniform('Peskasta bluza i maslinaste pantalone, svetla kapa'), name: 'Sand uniform · Berthier', model: lowpoly, weapon: berthier, hatColor: 0x9a8f72, outfit: { 'army.green': 0x8f8467, avocado: 0x5a5a40 } },
}

export const infantryModels = [...new Set(Object.values(variants).flatMap(({ model, weapon }) => [model, weapon.model]))]
