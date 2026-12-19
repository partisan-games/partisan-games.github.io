import { description as rifleman, models as riflemanModels, meshModel as riflemanModel } from './GermanSoldier.js'
import uniformDress from '/core3d/actor/characters/uniformDress.js'
import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'

/**
 * A simple German rifleman of some seven hundred triangles, his helmet, belt and gas-mask can on him, rigged in
 * Mixamo (owner, 2026-12-02): the German rifleman's clips and rifle on his own model.
 */
export const meshModel = { ...riflemanModel, file: 'german-lowpoly/model.fbx' }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = riflemanModels.map(model => model === riflemanModel ? meshModel : model)

/** His whole picture, of the `folder` of his: his cloth, face and gear are one picture. */
const picture = (folder, file = 'uniform.webp') => ({ 'mat_0-1507eda0.jpg': `german-lowpoly/${folder}/${file}` })

/**
 * The badges of the army on his feldgrau tunic (owner, 2026-12-03), each at its place, a unit's own coming with the level
 * that needs it: the eagle on his right breast, above the pocket, the double braids on both points of his collar; and
 * the place of a unit's own, of none of the army's, on his right sleeve, above his elbow; as measured on his model.
 */
const insignia = [
  { place: 'breast', picture: 'insignia/heer-breast-eagle.webp', on: ['mat_0-1507eda0.jpg'],
    at: [-.09, -.06, 1.355], facing: [-.14, -.93, .31], up: [0, 0, 1], width: .085, height: .05, depth: .03 },
  { place: 'rightCollar', picture: 'insignia/heer-collar-litzen.webp', on: ['mat_0-1507eda0.jpg'],
    at: [-.048, -.024, 1.44], facing: [-.48, -.64, .6], up: [0, 0, 1], width: .04, height: .025, depth: .02 },
  { place: 'leftCollar', picture: 'insignia/heer-collar-litzen.webp', on: ['mat_0-1507eda0.jpg'],
    at: [.078, -.024, 1.443], facing: [.48, -.65, .59], up: [0, 0, 1], width: .04, height: .025, depth: .02 },
  { place: 'sleeve', on: ['mat_0-1507eda0.jpg'],
    at: [-.241, .05, 1.336], facing: [-.7, .05, .72], up: [.71, 0, .7], width: .06, height: .08, depth: .03 },
]

/** His figure in the Wehrmacht's feldgrau, RAL 6006, with the army's badges, by his `unit`. */
export const dressOf = soldierDress(picture('feldgrau'), { insignia })

/** His figure in a smock of the army's splinter pattern, which bore no badges, over his feldgrau trousers. */
export const splinterDress = uniformDress(picture('splittertarn'))

/** His figure in the white winter cover over his whole uniform, without badges, for levels with snow (owner, 2026-12-03). */
export const snowDress = uniformDress(picture('snow'))

/** His younger face, after a photograph of 1943, in each of his whole pictures, by their `folder`. */
const youngPicture = folder => picture(folder, 'uniform-face-1943.webp')
export const youngFaces = { feldgrau: youngPicture('feldgrau'), splittertarn: youngPicture('splittertarn'), snow: youngPicture('snow') }

/** His figure with his younger face in the splinter smock, and in the winter cover. */
export const youngSplinterDress = soldierDress(youngFaces.splittertarn)()
export const youngSnowDress = soldierDress(youngFaces.snow)()

/** The face choices shared by the catalogue and Kraljevo. Each atlas preserves its existing uniform. */
export const catalogueFaces = [
  { id: 'uglasto', name: 'Uglasto lice' },
  { id: 'usko', name: 'Usko lice' },
  { id: 'starije', name: 'Starije lice' },
].map(({ id, name }) => {
  const file = `lice-${id}.webp`
  return { id, name, value: {
    feldgrau: picture('feldgrau', file),
    splinterDress: uniformDress(picture('splittertarn', file)),
    snowDress: uniformDress(picture('snow', file)),
  } }
})

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { ...rifleman, model: meshModel }

/** The same rifleman with stick grenades, as the German rifleman's grenadier. */
export const grenadier = withGrenades(description, 'stick')
