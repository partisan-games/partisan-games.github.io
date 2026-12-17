import { chetnikField, chetnikMixed } from '/core/actor/soldiers/uniforms.js'
import pixelOutfit from '/core3d/actor/characters/pixelOutfit.js'
import * as riflemanModule from '/core3d/actor/derived/ww2/Chetnik.js'
import * as gunnerModule from '/core3d/actor/derived/ww2/ChetnikSubara.js'
import * as lowpolyModule from '/core3d/actor/derived/ww2/ChetnikLowpoly.js'
import { faceOption } from './faceOption.js'

/** The Chetniks of the look book. */

/** The figure and gun of a character's `description`, which its looks dress. */
const figureOf = ({ model, twoHandedWeapon, firearm }) => ({ model, weapon: { model: twoHandedWeapon, firearm } })
/** The dress `first`, and `then` over it. */
const both = (first, then) => (mesh, textures) => {
  first?.(mesh, textures)
  then(mesh, textures)
}

const riflemanUniform = { ...chetnikMixed, name: 'Braon vojnička bluza, kaki pantalone i šubara' }
const chetnikRifleman = {
  uniform: riflemanUniform,
  looks: [
    { id: 'original', name: 'Osnovna', uniform: riflemanUniform, ...figureOf(riflemanModule.description) },
    { id: 'pixel-art', name: 'Pixel art', uniform: riflemanUniform, ...figureOf(riflemanModule.description),
      dress: pixelOutfit({
        skin: 'cetnik/cetnik-strelac-pixel-art/face.webp',
        brown: 'cetnik/cetnik-strelac-pixel-art/hair-beard.webp',
        'brown.uniform': 'cetnik/cetnik-strelac-pixel-art/blouse.webp',
        'khaki.trousers': 'cetnik/cetnik-strelac-pixel-art/trousers.webp',
        lips: 'cetnik/cetnik-strelac-pixel-art/lips.webp',
      }, { untinted: true }) },
  ],
  // his faces, on either of his clothes, as the levels give them
  options: [{ ...faceOption([
    { id: 'prvobitno', name: 'Prvobitno' },
    { id: 'mladji', name: 'Mlađi', value: riflemanModule.chetnikFaces.young },
    { id: 'mrsaviji', name: 'Mršaviji', value: riflemanModule.chetnikFaces.lean },
  ]), wear: (look, face) => face ? { ...look, dress: both(look.dress, face) } : look }],
}

const gunnerUniform = { ...chetnikMixed, name: 'Maslinasta bluza, braon pantalone i crna šubara s kokardom' }
const chetnikGunner = {
  uniform: gunnerUniform,
  looks: [
    { id: 'original', name: 'Osnovna', uniform: gunnerUniform, ...figureOf(gunnerModule.description),
      dressOf: ({ face }) => gunnerModule.dressSubaraOf(face) },
    { id: 'pixel-art', name: 'Pixel art', uniform: gunnerUniform, ...figureOf(gunnerModule.description),
      dressOf: ({ face }) => gunnerModule.dressSubaraPixelOf(face) },
  ],
  // his faces, on either of his looks, as the levels give them
  options: [faceOption([
    { id: 'prvobitno', name: 'Prvobitno' },
    { id: 'ostrije', name: 'Oštrije lice', value: gunnerModule.subaraFaces.angular },
    { id: 'punije', name: 'Punije lice', value: gunnerModule.subaraFaces.full },
  ])],
}

// the simple figure the Chetniks of Oštrelj are, seen only from afar: the rifleman, and the machine gunner in his šubara
const chetnikLowpoly = {
  uniform: chetnikField,
  looks: [
    { id: 'sajkaca', name: 'Šajkača', uniform: chetnikField, ...figureOf(lowpolyModule.description) },
    { id: 'subara', name: 'Šubara', uniform: { ...chetnikField, name: 'Poljska uniforma bivše Jugoslovenske vojske, crna šubara s kokardom' },
      ...figureOf({ ...lowpolyModule.description, model: lowpolyModule.subaraModel }) },
  ],
  options: [],
}

export default { chetnikRifleman, chetnikGunner, chetnikLowpoly }
