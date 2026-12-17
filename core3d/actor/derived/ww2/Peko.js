import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { accessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import { models as partisanCapModels, wearPartisanCap } from './PartisanCap.js'
import { commanderCapSeat, marshalCap, marshalCoat, marshalLowpolyModel, marshalLowpolyModule } from './Tito.js'

// Peko Dapčević, on Tito's figure, in his commander's blouse of 1944 under the common partisan cap

export const pekoFace = { 'mat_16-2d135560.jpg': 'peko-dapcevic/head.webp' }
export const peko1944 = { insignia: {
  rightCollar: 'peko-dapcevic/collar.webp', leftCollar: 'peko-dapcevic/collar.webp',
} }
const pekoMaps = {
  'mat_1-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_3-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_4-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_12-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_14-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_11-color_0.467440-0.467440-0.467440.jpg': 'peko-dapcevic/cloth.webp',
  'mat_2-33911f20.jpg': 'nazi-officer/33911f20.webp',
  'mat_9-2cf00a20.jpg': 'nazi-officer/2cf00a20.webp',
  'mat_17-27d6dde0.jpg': 'nazi-officer/27d6dde0.webp',
}
const pekoInsignia = [
  { place: 'rightCollar', on: marshalCoat,
    at: [-.046, .81, -.17], facing: [-.595, .731, -.334], up: [0, 1, 0], width: .027, height: .055, depth: .03 },
  { place: 'leftCollar', on: marshalCoat,
    at: [-.048, .816, .164], facing: [-.644, .734, .215], up: [0, 1, 0], width: .027, height: .055, depth: .03 },
]
/**
 * Peko's cap, the common partisan cap in his own look, as the look of his clothes names it (`userData.capLook`), set on
 * his head as the commander's cap is on Tito's, the same figure, his modelled cap taken off (owner, 2026-12-06).
 */
export const pekoCap = accessory('kapa', 'Kapa', partisanCapModels, mesh =>
  wearPartisanCap(mesh, { ...commanderCapSeat, look: mesh.userData.capLook ?? 'peko', shift: { size: .912, up: -.107, forward: .014 } }))
/** The dress of `dressOf` the choices, without his modelled cap, and his cap in `capLook` over it. */
const pekoCapped = (dressOf, capLook) => choices => {
  const dress = dressOf(choices)
  return (mesh, ...rest) => {
    mesh.userData.capLook = capLook
    dress(mesh, ...rest)
    wearAccessory(mesh, pekoCap)
  }
}
export const pekoDressOf = pekoCapped(soldierDress(pekoMaps, { insignia: pekoInsignia, takenOff: marshalCap }), 'peko')
export const pekoPixelFace = { 'mat_16-2d135560.jpg': 'peko-dapcevic/pixel-art/head.webp' }
export const pekoPixel1944 = { insignia: {
  rightCollar: 'peko-dapcevic/pixel-art/collar.webp', leftCollar: 'peko-dapcevic/pixel-art/collar.webp',
} }
export const pekoPixelDressOf = pekoCapped(soldierDress(Object.fromEntries(Object.entries(pekoMaps).map(([material, file]) =>
  [material, `peko-dapcevic/pixel-art/${file.split('/').at(-1)}`])), { insignia: pekoInsignia, takenOff: marshalCap }),
'peko-pixel-art')
export const pekoUniform = { name: 'Komandantska bluza i partizanska kapa · 1944', army: 'Partizani', branch: 'NOVJ',
  period: '1944',
  note: 'Prema ratnim portretima Peka; kroj prilagođen postojećoj osnovi, sivomaslinasta boja je rekonstrukcija prema crno-belim snimcima.',
  reference: { title: 'Peko · uzori 1944', href: '../docs/references/ww2-yu/peko-dapcevic/README.md' } }
const pekoModel = { ...marshalLowpolyModel, file: 'peko-dapcevic/model.fbx' }
/** What to load; a game awaits requestModels(models) before it creates him. */
export const models = [pekoModel, ...partisanCapModels]

/** How he looks, sounds and acts, for a character made of a body and its model. */
export const description = { ...marshalLowpolyModule.description, model: pekoModel, uniform: pekoUniform }
