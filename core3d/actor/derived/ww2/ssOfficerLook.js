import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { prinzEugen } from './ssUnits.js'

/** The materials of his model that show his coat's picture: his coat, the tunic under it, gloves, belt and medals. */
const coat = [1, 3, 4, 12, 14].map(slot => `mat_${slot}-2d1357e0.jpg`)

/**
 * His party armband and the grey patch of its decal on his right sleeve, of a uniform of the party, not the field
 * (owner, 2026-12-03).
 */
const takenOff = ['mat_5-27d6db40.jpg', 'mat_15-color_0.467440-0.467440-0.467440.jpg']

const cloth = ['mat_12-2d1357e0.jpg']

/**
 * The badges of an officer of the Waffen-SS on his greatcoat (owner, 2026-12-03), each at its place, a unit's own coming
 * with the level that needs them: the runes on the point of his right collar, an SS-Untersturmführer's patch on the left,
 * over the white mark his coat's picture had on both; the eagle on his left sleeve, over the army's eagle it had there,
 * painted over, as measured on his model.
 */
const insignia = [
  { place: 'rightCollar', picture: 'insignia/ss-collar-patch.webp', on: cloth,
    at: [-.046, .81, -.17], facing: [-.595, .731, -.334], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'leftCollar', picture: 'insignia/officer-collar-patch.webp', on: cloth,
    at: [-.048, .816, .164], facing: [-.644, .734, .215], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'sleeve', picture: 'insignia/ss-sleeve-eagle.webp', on: [...cloth, 'mat_14-2d1357e0.jpg'],
    at: [.05, .68, .38], facing: [-.1, .33, .94], up: [0, 1, 0], width: .12, height: .06, depth: .03 },
]

/**
 * The SS officer's figure in the feldgrau wool greatcoat of an officer of the Waffen-SS, of the cut of his leather coat
 * (owner, 2026-12-03), by the `unit` whose badges he wears.
 */
export const dressSSOfficerOf = soldierDress(Object.fromEntries(coat.map(material =>
  [material, 'nazi-officer/feldgrau/coat.webp'])), { insignia, takenOff })

/**
 * His figure in it with the badges of Prinz Eugen (owner, 2026-12-03): what he looks like in the games and the catalog
 * unless a level or a look of the catalog dresses him otherwise.
 */
export default dressSSOfficerOf({ unit: prinzEugen })
