import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { prinzEugen } from './ssUnits.js'

/** The SS gunner's pictures, `map`s of his folder, by the slots of the materials of his model's `source` picture. */
const maps = entries => Object.fromEntries(entries.flatMap(([source, map, slots]) => slots.map(slot =>
  [`mat_${slot}-${source}.jpg`, `german-machine-gunner/${map}.webp`])))

/** His face and eyes redrawn as pixel art, the `name`d. */
const face = name => maps([
  ['3359EFA0', `german-heavy-pixel-art/face${name}`, [6]],
  ['278A34A0', `german-heavy-pixel-art/eyes${name}`, [15]],
])

/**
 * The faces a level can give him (owner, 2026-12-03): his first, of his model's own, his second, which he has unless
 * a level gives him another, and the younger third, with the second's eyes, as his pictures have them.
 */
export const gunnerFaces = { first: face(''), second: face('-new-identity'),
  young: maps([['3359EFA0', 'german-heavy-pixel-art/face-young', [6]]]) }

/**
 * His pictures, by the materials that show them: his second face and his bag redrawn as pixel art (owner, 2026-12-03),
 * and his tunic and helmet in `uniform` and his trousers in `trousers`, by the folders of their pictures; the decals of
 * the helmet, faces of its shell, painted over with it.
 */
const pictures = (uniform, trousers = 'feldgrau') => ({ ...gunnerFaces.second, ...maps([
  ['3359AD00', 'german-heavy-pixel-art/canvas-bag', [2]],
  ['3754B440', `${trousers}/trousers`, [3]],
  ['37547580', `${uniform}/tunic`, [4]],
  ['278A3DA0', `${uniform}/helmet`, [5]],
]) })

/**
 * The parts of his black uniform that a field uniform had not, his party armband and the grey swastikas on his right
 * sleeve and on the left of his helmet, his badges showing the party's shield there (owner, 2026-12-03).
 */
const takenOff = ['mat_19-278A3880.jpg', 'mat_1-17B14C80.jpg']

/**
 * The standard badges of the Waffen-SS on his field uniform (owner, 2026-12-03), each at its place, a unit's own coming
 * with the level that needs them: the runes on his right collar, over the plain black patch of his tunic's picture, its
 * rank's on the left as the picture has it; the eagle on his left sleeve, a third of the way from shoulder to elbow; the
 * runes on the right side of his helmet and the party's shield on its left, over the decals the shell has there; as
 * measured on his model.
 */
const insignia = [
  { place: 'rightCollar', picture: 'insignia/ss-collar-patch.webp', on: ['mat_4-37547580.jpg'],
    at: [-.146, .849, -.055], facing: [-.752, .471, -.461], up: [0, 1, 0], width: .07, height: .05, depth: .03 },
  { place: 'sleeve', picture: 'insignia/ss-sleeve-eagle.webp', on: ['mat_4-37547580.jpg'],
    at: [-.008, .627, .375], facing: [.032, .471, .881], up: [.059, .879, -.472], width: .1, height: .05, depth: .03 },
  { place: 'helmetRight', picture: 'insignia/ss-helmet-runes.webp', on: ['mat_5-278A3DA0.jpg'],
    at: [-.064, 1.108, -.126], facing: [.147, .264, -.953], up: [0, 1, 0], width: .046, height: .056, depth: .03 },
  { place: 'helmetLeft', picture: 'insignia/party-shield.webp', on: ['mat_5-278A3DA0.jpg'],
    at: [-.064, 1.108, .126], facing: [.147, .264, .953], up: [0, 1, 0], width: .046, height: .056, depth: .03 },
]

/**
 * The SS gunner's figure in his feldgrau field uniform of the Waffen-SS, by the `unit` whose badges he wears and his
 * `face`.
 */
export const dressSSGunnerOf = soldierDress(pictures('feldgrau'), { insignia, takenOff })

/**
 * His figure in it with the badges of Prinz Eugen (owner, 2026-12-03): what he looks like in the games and the catalog
 * unless a level or a look of the catalog dresses him otherwise.
 */
export default dressSSGunnerOf({ unit: prinzEugen })

/** His dress of the games with each of his faces, his second first, for a level to give in turn. */
export const ssGunnerDresses = [undefined, gunnerFaces.first, gunnerFaces.young]
  .map(face => dressSSGunnerOf({ unit: prinzEugen, face }))

/**
 * The SS gunner's figure in his smock and helmet cover in the SS plane tree pattern, Platanen, over his feldgrau
 * trousers (owner, 2026-12-03), by his unit and face as his field uniform: of the badges only that on the collar of his
 * tunic, worn out over the smock, as the smock and cover had none.
 */
export const dressSSGunnerCamouflageOf = soldierDress(pictures('platanen'), {
  insignia: insignia.filter(({ place }) => place === 'rightCollar'), takenOff })

/**
 * His figure in the white winter cover over his whole uniform and helmet, for levels with snow (owner, 2026-12-03), by
 * his face: without badges, as the cover had none.
 */
export const dressSSGunnerSnowOf = soldierDress(pictures('snow', 'snow'), { takenOff })
