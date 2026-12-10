import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { prinzEugen } from './ssUnits.js'

const coat = ['3753F2C0', [2]]

/**
 * The SS rifleman's pictures in `uniform`, by the folder of their pictures: his helmet the SS gunner's, of the same
 * picture, its decals painted over with its shell.
 */
const pictures = uniform => Object.fromEntries([
  [...coat, `nazi/${uniform}/coat`],
  ['278A3DA0', [3], `german-machine-gunner/${uniform}/helmet`],
].flatMap(([source, slots, map]) => slots.map(slot => [`mat_${slot}-${source}.jpg`, `${map}.webp`])))

/**
 * His party armband and the grey swastikas on his right sleeve and helmet, of a uniform of the party, not the field, and
 * the red and gold strip over the right decal of his helmet, which hides its runes.
 */
const takenOff = ['mat_19-278A3880.jpg', 'mat_0-17B14C80.jpg', 'mat_22-278A3DA0.jpg']

const on = coat[1].map(slot => `mat_${slot}-${coat[0]}.jpg`)
const helmet = ['mat_3-278A3DA0.jpg']

/**
 * The standard badges of the Waffen-SS on his greatcoat and helmet (owner, 2026-12-03), each at its place, a unit's own
 * coming with the level that needs them: the runes on his right collar, a private's plain black patch on the left, the
 * eagle on his left sleeve, a third of the way from shoulder to elbow, the runes on the right side of his helmet and the party's shield on
 * its left, smaller than the decals the shell has there, above the band that covers them, as measured on his model.
 */
const insignia = [
  { place: 'rightCollar', picture: 'insignia/ss-collar-patch.webp', on,
    at: [-.18, .83, -.085], facing: [-.81, .45, -.38], up: [0, 1, 0], width: .07, height: .05, depth: .03 },
  { place: 'leftCollar', picture: 'insignia/plain-collar-patch.webp', on,
    at: [-.186, .83, .085], facing: [-.79, .45, .42], up: [0, 1, 0], width: .07, height: .05, depth: .03 },
  { place: 'sleeve', picture: 'insignia/ss-sleeve-eagle.webp', on,
    at: [-.031, .653, .408], facing: [.035, .451, .892], up: [.069, .889, -.452], width: .1, height: .05, depth: .03 },
  { place: 'helmetRight', picture: 'insignia/ss-helmet-runes.webp', on: helmet,
    at: [-.067, 1.155, -.109], facing: [.144, .261, -.954], up: [0, 1, 0], width: .03, height: .036, depth: .03 },
  { place: 'helmetLeft', picture: 'insignia/party-shield.webp', on: helmet,
    at: [-.063, 1.155, .134], facing: [.139, .264, .954], up: [0, 1, 0], width: .03, height: .036, depth: .03 },
]

/** The SS rifleman's figure in the feldgrau greatcoat of the Waffen-SS, by the `unit` whose badges he wears. */
export const dressSSRiflemanOf = soldierDress(pictures('feldgrau'), { insignia, takenOff })

const faceNames = [['cleanShaven', 'clean-shaven'], ['mature', 'face-mature'], ['young', 'face-young']]
const facesIn = folder => Object.fromEntries(faceNames.map(([name, picture]) =>
  [name, { 'mat_17-322DF360.jpg': `nazi/${folder}/${picture}.webp` }]))

/** His faces besides his model's own, drawn over its face, of any uniform (owner, 2026-12-03). */
export const ssRiflemanFaces = facesIn('faces')

/** The same faces in his pixel art, each in the place of its own. */
const pixelFaces = new Map(Object.entries(facesIn('pixel-art')).map(([name, face]) => [ssRiflemanFaces[name], face]))

/**
 * The materials of his model that show a picture, but those he takes off, by the picture each shows; the pixel art of
 * his coat and helmet stand for theirs.
 */
const pictured = ['mat_1-278A3DA0', 'mat_4-3359AD00', 'mat_5-278A3B20', 'mat_6-3753F2C0', 'mat_7-3753F6A0',
  'mat_8-D3E7CE0', 'mat_9-28FF79E0', 'mat_10-3753F2C0', 'mat_11-3753F6A0', 'mat_12-278A3DA0', 'mat_13-278A3B20',
  'mat_14-2FE07B80', 'mat_15-2FE07B80', 'mat_16-278A10C0', 'mat_17-322DF360', 'mat_18-278A10C0', 'mat_20-3753F920',
  'mat_21-278A34A0']
const pixelDressOf = soldierDress({
  ...Object.fromEntries(pictured.map(material => [`${material}.jpg`, `nazi/pixel-art/${material.split('-')[1]}.webp`])),
  ...Object.fromEntries(Object.keys(pictures('feldgrau')).map(material =>
    [material, `nazi/pixel-art/${material === helmet[0] ? 'helmet' : 'coat'}.webp`])),
}, { insignia, takenOff })

/**
 * The same greatcoat, helmet and badges in his trial pixel art (AR-51, owner, 2026-12-10), every picture of his model
 * cut to half and painted in a few colours (scripts/pixel-pictures.py), and any of his faces in it.
 */
export const dressSSRiflemanPixelOf = ({ unit, face } = {}) => pixelDressOf({ unit, face: pixelFaces.get(face) ?? face })

/**
 * His figure in it with the badges of Prinz Eugen: what he looks like in the games and the catalog unless a level or a
 * look of the catalog dresses him otherwise; his pixel art is his default (owner, 2026-12-10).
 */
export default dressSSRiflemanPixelOf({ unit: prinzEugen })

/** His dress of the games with each of his faces, his own first, for a level to give in turn. */
export const ssRiflemanDresses = [undefined, ...Object.values(ssRiflemanFaces)]
  .map(face => dressSSRiflemanPixelOf({ unit: prinzEugen, face }))

/**
 * The SS rifleman's figure in the same greatcoat and his helmet's cover in the SS plane tree pattern, Platanen, as the
 * gunner's smock (owner, 2026-12-03), with the badges of a unit, by the unit: but for those of his collar none, as the
 * gunner's smock and cover had none.
 */
export const dressSSRiflemanCamouflageOf = soldierDress(pictures('platanen'), {
  insignia: insignia.filter(({ place }) => place.endsWith('Collar')), takenOff })

/**
 * His figure in the white winter cover over his greatcoat and helmet, for levels with snow (owner, 2026-12-03): without
 * badges, as the cover had none.
 */
export const dressSSRiflemanSnowOf = soldierDress(pictures('snow'), { takenOff })
