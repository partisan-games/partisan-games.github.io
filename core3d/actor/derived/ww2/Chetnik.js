import { description as partisan } from './PartisanLowpoly.js'
import untintedPixelDress from '/core3d/actor/characters/untintedPixelDress.js'

const model = { ...partisan.model, file: 'cetnik/model.fbx', catalogId: 'cetnik-strelac-3d' }

export const models = [model, partisan.twoHandedWeapon]
// Sava's body and gun on the Chetnik's model, in the Chetnik's own clothes
export const description = { ...partisan, model, dress: undefined }

/**
 * His faces besides his own, younger and leaner, drawn over the skin of his face, on any of his clothes; a level gives
 * them in turn, so no two neighbours look alike.
 */
export const chetnikFaces = {
  young: untintedPixelDress({ skin: 'cetnik/cetnik-strelac-pixel-art/face-young-v2.webp' }),
  lean: untintedPixelDress({ skin: 'cetnik/cetnik-strelac-pixel-art/face-lean-v2.webp' }),
}
