import { description as basePartisan, partisanOutfits } from './Partisan.js'
import { description as resistance } from './ResistanceFighter.js'
import { description as soviet } from './SovietPartisan.js'
import { dressNikoletinaNavy } from './nikoletinaLook.js'
import { partisanMixed } from '/core/actor/uniforms.js'
import withDefaultLook from '/core/actor/withDefaultLook.js'
import pixelDress from '/core3d/actor/characters/pixelDress.js'
import { description as simple } from './PartisanLowpoly.js'
import { rifle as rifleModel } from '/core3d/actor/weaponModels.js'
import { partisanGuns } from './weaponPackages.js'

const size = { fitVisible: true, size: 1.74 }
export const regular = { ...basePartisan.model, ...size, animDict: { walk: 'Rifle Walk', dead: 'Crouch Death' } }
export const resistanceFighterModel = { ...resistance.model, ...size, animDict: {} }
export const lowpoly = { ...simple.model, ...size, animDict: {} }

// the guns a partisan holds them as, of his package, but his rifle the Mauser of the levels; another army's look names
// its own
const packed = (firearm, rounds) => ({ ...partisanGuns.find(gun => gun.firearm === firearm), rounds })
const rifle = { model: rifleModel, rounds: 1, firearm: 'mauserM24' }
const berthier = packed('berthier', 1)
const mg = packed('mg42', 3)
const mp40 = packed('mp40', 3)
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
const wool = 'resistance-fighter/brown-wool-shirt.jpg', moustache = 'resistance-fighter/partisan-moustache.jpg'
const uniform = name => ({ ...partisanMixed, name })
const nape = 'mat_14-color_0.467440-0.467440-0.467440.jpg'
/**
 * The looks of the worker's cap, the cap item's and his variations', by name (owner, 2026-12-06): a picture in `pixel`
 * art, a colour (`swatch`), or his own.
 */
export const workerCaps = {
  'pixel-art': { name: 'Pixel art', pixel: 'resistance-fighter/worker-cap-star/pixel-art.webp' },
  'pixel-prazna': { name: 'Pixel prazna', pixel: 'resistance-fighter/brka-pixel-art/cap.webp' },
  osnovna: { name: 'Osnovna' },
  braon: { name: 'Braon', swatch: 0xa18b65 },
  crna: { name: 'Crna', swatch: 0x34343a },
  tamna: { name: 'Tamna', swatch: 0x4f513d },
}
/** The worker's variation `look` in his cap `look.cap` of `workerCaps`, his own if none. */
function inWorkerCap(look) {
  const { pixel, swatch } = workerCaps[look.cap ?? 'osnovna']
  const pixelMaps = look.pixelMaps && { ...look.pixelMaps, ...pixel && { [cap]: pixel } }
  return { ...look, model: resistanceFighterModel, ...pixelMaps && { pixelMaps, dress: pixelDress(pixelMaps) },
    ...swatch !== undefined && { outfit: { ...look.outfit, [cap]: swatch } } }
}
// the worker's own clothes in pixel art, his face chosen apart (owner, 2026-12-03)
const workerPixelMaps = {
  [nape]: 'resistance-fighter/crni-pixel-art/nape.webp',
  [shirt]: 'resistance-fighter/crni-pixel-art/shirt.webp',
  [trousers]: 'resistance-fighter/crni-pixel-art/trousers.webp',
}
// the worker's brown shirt and dark trousers in pixel art, his face chosen apart
const brownPixelMaps = {
  [nape]: 'resistance-fighter/crni-pixel-art/nape.webp',
  [shirt]: 'resistance-fighter/brka-pixel-art/shirt.webp',
  [trousers]: 'resistance-fighter/brka-pixel-art/trousers.webp',
}
/** The material of a worker's face, and the moustache a face of his can have on it. */
export const workerFace = { slot: face, moustache }
/** The material of a worker's cap, a part of his own. */
export const workerCapSlot = cap

// a look a game asks for that is no longer here is the default, the first
export const variants = withDefaultLook({
  strelac: { uniform: uniform('Jednobojna vunena bluza i braon pantalone, partizanska kapa'), name: 'Osnovna', model: regular, weapon: rifle, outfit: partisanOutfits.wool },
  smedji: { uniform: uniform('Braon bluza, tamne pantalone i partizanska kapa'), name: 'Brown uniform · Berthier', model: lowpoly, weapon: berthier, outfit: { 'army.green': 0x665541, avocado: 0x40372f } },
  mitraljezac: { uniform: uniform('Maslinasta bluza, teget pantalone i partizanska kapa'), name: 'Machine gunner', model: riflemanModel, weapon: mg, dress: dressNikoletinaNavy },
  // his default look, and in place of his blue shirt in the games (owner, 2026-12-06)
  plava: inWorkerCap({ uniform: uniform('Svetla radnička košulja, maslinaste pantalone i braon kapa'), name: 'Pixel art · Berthier', weapon: berthier, pixelMaps: workerPixelMaps, cap: 'pixel-art' }),
  // in place of his plain worker's clothes (owner, 2026-12-06)
  smedja: inWorkerCap({ uniform: uniform('Smeđa košulja, tamne pantalone i radnička kapa'), name: 'Brown pixel art · Berthier', weapon: berthier, pixelMaps: brownPixelMaps, cap: 'pixel-prazna' }),
  vuna: inWorkerCap({ uniform: uniform('Braon vunena košulja i svetle pantalone'), name: 'Wool shirt · rifle', weapon: rifle, outfit: { [shirt]: wool, [trousers]: 0xc7ac82 } }),
  oker: inWorkerCap({ uniform: uniform('Oker košulja, smeđe pantalone i kapa'), name: 'Ochre shirt · rifle', weapon: rifle, outfit: { [shirt]: 0xb29a69, [trousers]: 0xc1af90 }, cap: 'braon' }),
  // the crowd that sees the Partisan train off at Oštrelj
  teget: inWorkerCap({ uniform: uniform('Teget košulja, smeđe pantalone i tamna kapa'), name: 'Navy shirt · rifle', weapon: rifle, outfit: { [shirt]: 0x3e4a5c, [trousers]: 0x6a5a45 }, cap: 'crna' }),
  ciglasti: inWorkerCap({ uniform: uniform('Crvenkastosmeđa košulja i sive pantalone'), name: 'Brick shirt · MP40', weapon: mp40, outfit: { [shirt]: 0x7a4334, [trousers]: 0x7e7d78 } }),
  zelenkasti: inWorkerCap({ uniform: uniform('Zelenkasta košulja, braon pantalone i kapa'), name: 'Green shirt · rifle', weapon: rifle, portrait: 'moustache', outfit: { [shirt]: 0x5c6147, [trousers]: 0x6e5a44, [face]: moustache }, cap: 'tamna' }),
  // the blouse, trousers and cap of one cold light grey white, as winter whites (owner, 2026-12-03); the cap is of the
  // blouse's material
  snezna: { uniform: uniform('Snežna uniforma: svetla bluza, pantalone i kapa iste boje'), name: 'Snow uniform · Berthier', model: lowpoly, weapon: berthier, outfit: { 'army.green': 0xcfd1cb, 'navy.blue': 0xcfd1cb, avocado: 0x5a5a40 } },
}, 'strelac')

export const infantryModels = [...new Set(Object.values(variants).flatMap(({ model, weapon }) => [model, weapon.model]))]
