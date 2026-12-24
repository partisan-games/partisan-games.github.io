import { kocaUniform, partisanMixed, savaUniform } from '/core/actor/soldiers/uniforms.js'
import pixelOutfit from '/core3d/actor/characters/pixelOutfit.js'
import { workerClothDress, workerClothMaps, workerClothTones } from '/core3d/actor/characters/workerCloth.js'
import { infantryWeapons, lowpoly, regular, riflemanModel, variants, workerCapSlot, workerCaps, workerFace }
  from '/core3d/actor/derived/ww2/partisanLooks.js'
import { dressWorkerCap } from '/core3d/actor/derived/ww2/WorkerCap.js'
import { kocaOwnFace, kocaPortrait, looks as kocaOwn } from '/core3d/actor/derived/ww2/Partisan.js'
import { drawPartisanCapStar } from '/core3d/actor/derived/ww2/sutjeskaLook.js'
import { looks as savaOwn, savaPixel, savaOriginalFace } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { prisonerLooks } from '/core3d/actor/derived/ww2/Prisoner.js'
import { looks as nikoletinaOwn } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import * as partisanWomen from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { popVlado } from '/core3d/actor/derived/ww2/PopVlado.js'
import { commander1942, commanderDressOf, commanderUniform, marshal1944, marshalLowpolyDressOf, marshalLowpolyModule,
  marshalLowpolyUniform, tito1943Face, tito1944Face } from '/core3d/actor/derived/ww2/Tito.js'
import * as pekoModule from '/core3d/actor/derived/ww2/Peko.js'
import { faceOption } from './faceOption.js'
import { danicaFaces, miraFaces, nikoletinaFaces } from './partisanFaces.js'

/**
 * The partisan infantry of the look book: Koča, Sava, the worker and Nikoletina, each a figure of his own model. A look
 * is `{ id, name, uniform, model, weapon }` and its clothes, `outfit`, `hatColor`, `dress` and `pixelMaps`; the first
 * is the default. `options` are chosen apart from the looks, each choice worn over any look by its option's `wear`.
 */

/** `variants[id]` as a look of a character in `uniform`, named `name`. */
const variant = (id, name, uniform) => {
  const { model, weapon, outfit, hatColor, dress, pixelMaps } = variants[id]
  return { id, name, uniform: { ...uniform, name: variants[id].uniform.name }, model, weapon, outfit, hatColor, dress, pixelMaps }
}
/** A character's own look `{ id, name, dress }`, of its module, on `model` with `weapon`, in `uniform`. */
const ownLook = ({ id, name, dress }, uniform, model, weapon = infantryWeapons.rifle) => ({ id, name, uniform, model, weapon, dress })
/** The dress `first`, and `then` over it. */
const both = (first, then) => (mesh, textures) => {
  first?.(mesh, textures)
  then(mesh, textures)
}

/**
 * Koča's faces, on any of his clothes (owner, 2026-12-03): his own, or his pixel art portrait of 1943. A portrait goes
 * over `underFace`, the look's dress without its own face, so that face is not loaded only to be covered.
 */
const kocaFaces = { id: 'face', name: 'Lice', choices: [
  { id: 'osnovno', name: 'Osnovno' },
  { id: 'portret-1943', name: 'Portret 1943', value: kocaPortrait },
], wear: (look, face) => face ? { ...look, dress: both(look.underFace ?? look.dress, face) } : look }

const koca = {
  uniform: kocaUniform,
  // his pixel art first, as the games show him, and not his model's own camouflage (owner, 2026-12-03)
  looks: [
    ownLook(kocaOwn[0], { ...kocaUniform, name: 'Maskirna bluza i braon pantalone, partizanska kapa' }, regular),
    // the red star over the raised star of his cap
    { ...variant('strelac', 'Braon', kocaUniform), dress: both(kocaOwnFace, drawPartisanCapStar), underFace: drawPartisanCapStar },
  ],
  options: [kocaFaces],
}

const savaLook = (id, name, clothes, uniformName) => ({ ...ownLook({ id, name, dress: savaPixel(clothes) },
  { ...savaUniform, name: uniformName }, lowpoly, variants[id].weapon), outfit: { avocado: variants[id].outfit.avocado } })

const savaFaces = { ...faceOption([
  { id: 'portret-1943', name: 'Portret 1943' },
  { id: 'osnovno', name: 'Prethodno', value: savaOriginalFace },
]), wear: (look, face) => face ? { ...look, dress: both(look.dress, face) } : look }

// Sava's SMB blouse with pockets comes first (owner, 2026-12-18).
const sava = {
  uniform: savaUniform,
  looks: [
    ownLook(savaOwn[0], { ...savaUniform, name: 'SMB bluza s prsnim džepovima, sivosmeđe pantalone i partizanska kapa' }, lowpoly),
    ownLook(savaOwn[1], { ...savaUniform, name: 'SMB bluza, sivosmeđe pantalone i partizanska kapa' }, lowpoly),
    ownLook(savaOwn[2], { ...savaUniform, name: 'Maslinasta bluza, sivosmeđe pantalone i partizanska kapa' }, lowpoly),
    savaLook('smedji', 'Braon', { 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-brown-folds-back.webp' },
      'Braon bluza, sivosmeđe pantalone i partizanska kapa'),
    // his pixel art blouse, cap and trousers, with their folds, in the snow white of scripts/uniform_colors.py (owner,
    // 2026-12-03)
    savaLook('snezna', 'Snežna', { 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-snow-back.webp',
      'navy.blue': 'partisan-lowpoly/savo-pixel-art/trousers-snow.webp' }, 'Snežna uniforma: svetla bluza, pantalone i kapa iste boje'),
  ],
  options: [savaFaces],
}

/** `maps` without the material `slot`; the same maps if they have none. */
const without = (maps, slot) => !maps || !(slot in maps) ? maps
  : Object.fromEntries(Object.entries(maps).filter(([name]) => name !== slot))

/** Faces and caps can change without replacing the shared cloth shader. */
const workerDress = look => look.cloth
  ? both(pixelOutfit(Object.fromEntries(Object.entries(look.pixelMaps).filter(([slot]) => !(slot in workerClothMaps)))),
    workerClothDress(look.cloth))
  : pixelOutfit(look.pixelMaps)

/** His default face, the first of `workerFaces`, which he wears until a face is chosen: his file does not load its own. */
const workerDefaultFace = 'resistance-fighter/crni-pixel-art/face.webp'

/** The same face, cap and gun, with two common cloth images in place of per-outfit pictures or flat tints. */
function workerLook(id, name) {
  const look = variant(id, name, partisanMixed)
  const outfit = Object.fromEntries(Object.entries(look.outfit ?? {}).filter(([slot]) => !(slot in workerClothMaps)))
  const shared = { ...look, outfit, pixelMaps: { [workerFace.slot]: workerDefaultFace, ...look.pixelMaps, ...workerClothMaps },
    cloth: workerClothTones[id] }
  return { ...shared, dress: workerDress(shared) }
}

/** The worker's `look` with his `face` of `workerFaces`: its picture in pixel art, or its file over his model's own. */
function wearWorkerFace(look, face) {
  const { slot } = workerFace
  if (look.pixelMaps) {
    const pixelMaps = { ...without(look.pixelMaps, slot), [slot]: face.pixel }
    const dressed = { ...look, outfit: without(look.outfit, slot), pixelMaps }
    return { ...dressed, dress: workerDress(dressed) }
  }
  const outfit = without(look.outfit, slot)
  return { ...look, outfit: face.file ? { ...outfit, [slot]: face.file } : outfit }
}

/** The worker's `look` without his cap. */
const withoutWorkerCap = look => ({ ...look, outfit: without(look.outfit, workerCapSlot),
  pixelMaps: without(look.pixelMaps, workerCapSlot) })

/** The worker's `look` in his cap `cap` of `workerCaps` in place of its own. */
function wearWorkerCap(look, cap) {
  const bare = withoutWorkerCap(look)
  const dress = bare.pixelMaps ? workerDress(bare) : bare.dress
  return { ...bare, dress(mesh, textures) {
    dress?.(mesh, textures)
    dressWorkerCap(mesh, cap, textures)
  } }
}

/** The looks of the worker's cap, chosen apart from his clothes, as his face is (owner, 2026-12-06). */
const workerCapOption = { id: 'cap', name: 'Kapa',
  choices: Object.entries(workerCaps).map(([id, { name }]) => ({ id, name, value: id })), wear: wearWorkerCap }

/**
 * The worker's faces, on any of his clothes (owner, 2026-12-03): his own, Brka's with his moustache, each drawn in his
 * pixel art too, or one of the camp's prisoners. A face changes only the face: every one is of the worker's build.
 */
const workerFaces = { id: 'face', name: 'Lice', choices: [
  { id: 'osnovno', name: 'Osnovno', value: { pixel: workerDefaultFace } },
  { id: 'brka', name: 'Brka', value: { file: workerFace.moustache, pixel: 'resistance-fighter/brka-pixel-art/face.webp' } },
  ...prisonerLooks.map(({ name, outfit }, prisoner) => {
    const file = outfit[workerFace.slot]
    return { id: name.toLowerCase(), name, value: { file, pixel: file, prisoner } }
  }),
], wear: wearWorkerFace }

/** The partisan infantry looks of the worker by their clothes alone, as the gun is chosen apart from them. */
const workerLooks = { plava: 'Pixel plava', smedja: 'Pixel smeđa', teget: 'Teget',
  ciglasti: 'Crvenkasta', zelenkasti: 'Zelenkasta' }

// pixel art first, as his default look, and his own camouflage left out (owner)
const worker = {
  uniform: partisanMixed,
  looks: Object.entries(workerLooks).map(([id, name]) => workerLook(id, name)),
  options: [workerFaces, workerCapOption],
}

const nikoletina = {
  uniform: partisanMixed,
  // only his pixel art clothes (owner, 2026-12-05), the grey first (owner, 2026-12-09)
  looks: [
    ownLook(nikoletinaOwn[0], {
      ...partisanMixed, name: 'Siva vojnička bluza, tamne pantalone i siva kapa sa trobojkom i petokrakom',
      note: 'Boje i oznaka kape prema ilustraciji slovenačkog partizana 1942; postojeći kroj bluze i kape je sačuvan. Bez pripisivanja čina ili jedinice.',
      reference: { title: 'Siva partizanska odeća — ilustracija i opis oznaka', href: '../docs/references/ww2-yu/partizanske-uniforme/README.md' },
    }, riflemanModel, infantryWeapons.mg),
    ownLook(nikoletinaOwn[1], { ...partisanMixed, name: 'Maslinasta bluza, braon pantalone i partizanska kapa' }, riflemanModel,
      infantryWeapons.mg),
  ],
  options: [nikoletinaFaces],
}

/** The figure and gun of a character's `description`, which its looks dress; one with bare hands has none. */
const armedFigure = ({ model, twoHandedWeapon, firearm }) =>
  ({ model, ...twoHandedWeapon && { weapon: { model: twoHandedWeapon, firearm } } })

/** The looks of a partisan of `partisanFigure`, `block`, in the clothes of its looks, as `reference` shows them. */
const figureLooks = (block, reference) => Object.entries(block.looks).map(([id, { name: clothes, outfit }]) =>
  ({ id, name: clothes.split(/,| i /)[0], uniform: { ...partisanMixed, name: clothes, ...reference && { reference } },
    ...armedFigure(block.description), outfit }))

/** A woman of the Partisans, `block` of `PartisanWomen`, after the photographs of partisan women. */
const woman = (block, faces) => {
  const looks = figureLooks(block, { title: 'Partizanke 1942–1944 — fotografije', href: '../docs/references/ww2-yu/partizanke/README.md' })
  return { uniform: looks[0].uniform, looks, options: faces ? [faces] : [] }
}

const vladoUniform = { ...partisanMixed, name: 'Maslinasta bluza i braon pantalone',
  reference: { title: 'Vlado Zečević, Bosna, 1942', href: '../assets/models/character/soldier/winston/README.md' } }
// his pixel art, as the games show him, his one look
const vlado = {
  uniform: vladoUniform,
  looks: [{ id: 'pixel-art', name: 'Pixel art', uniform: vladoUniform, ...armedFigure(popVlado.description),
    dress: popVlado.description.dress }],
  options: [],
}

// his cap is of his model as marshal, and an accessory as commander
// the commander first, his default look (owner)
const tito = {
  uniform: commanderUniform,
  looks: [
    { id: 'komandant', name: 'Komandant', uniform: commanderUniform, ...armedFigure(marshalLowpolyModule.description),
      dressOf: commanderDressOf },
    { id: 'marsal', name: 'Maršal', uniform: marshalLowpolyUniform, ...armedFigure(marshalLowpolyModule.description),
      dressOf: ({ unit = marshal1944, face = tito1943Face }) => marshalLowpolyDressOf({ unit, face }) },
  ],
  options: [
    { id: 'unit', name: 'Oznake', choices: [
      { id: 'prema-uniformi', name: 'Prema uniformi' },
      { id: 'marsalske-1944', name: 'Maršalske · NOVJ 1944', value: marshal1944 },
      { id: 'komandantske-1942', name: 'Komandantske · 1942', value: commander1942 },
    ] },
    faceOption([
      { id: 'portret-1943', name: 'Portret 1943', value: tito1943Face },
      { id: 'lice-1944', name: 'Prethodno lice', value: tito1944Face },
    ]),
  ],
}

const { pekoUniform, pekoFace, peko1944, pekoPixelFace, pekoPixel1944, pekoDressOf, pekoPixelDressOf } = pekoModule
const peko = {
  uniform: pekoUniform,
  looks: [
    { id: 'pixel-art', name: 'Pixel art', uniform: pekoUniform, ...armedFigure(pekoModule.description),
      dressOf: ({ unit = pekoPixel1944, face = pekoPixelFace }) => pekoPixelDressOf({ unit, face }) },
    { id: 'bluza-1944', name: 'Bluza 1944', uniform: pekoUniform, ...armedFigure(pekoModule.description),
      dressOf: ({ unit = peko1944, face = pekoFace }) => pekoDressOf({ unit, face }) },
  ],
  options: [
    { id: 'unit', name: 'Oznake', choices: [
      { id: 'prema-izgledu', name: 'Prema izgledu', value: undefined },
      { id: 'novj-1944', name: 'NOVJ · 1944', value: peko1944 },
      { id: 'novj-pixel-art', name: 'NOVJ · Pixel art', value: pekoPixel1944 },
    ] },
    faceOption([
      { id: 'prema-izgledu', name: 'Prema izgledu', value: undefined },
      { id: 'peko-1944', name: 'Peko · 1944', value: pekoFace },
      { id: 'peko-pixel-art', name: 'Peko · Pixel art', value: pekoPixelFace },
    ]),
  ],
}

export default { koca, sava, worker, nikoletina, tito, peko, vlado,
  milka: woman(partisanWomen.milka), danica: woman(partisanWomen.danica, danicaFaces), jela: woman(partisanWomen.jela),
  zora: woman(partisanWomen.zora), mira: woman(partisanWomen.mira, miraFaces) }
