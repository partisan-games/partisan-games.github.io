import soldierDress from '/core3d/actor/characters/soldierDress.js'

/** The material of his model that shows his coat's picture: his coat, the tunic under it, gloves, belt and medals. */
const coat = ['mat_12-2d1357e0.jpg']

/**
 * His party armband and the grey patch of its decal on his right sleeve, of a uniform of the party, not the field
 * (owner, 2026-12-03).
 */
const takenOff = ['mat_5-27d6db40.jpg', 'mat_15-color_0.467440-0.467440-0.467440.jpg']

/**
 * The badges of an officer of the Waffen-SS on his greatcoat (owner, 2026-12-03), each at its place, a unit's own coming
 * with the level that needs them: the runes on the point of his right collar, an SS-Untersturmführer's patch on the left,
 * over the white mark his coat's picture had on both; the eagle on his left sleeve, over the army's eagle it had there,
 * painted over, as measured on his model.
 */
const insignia = [
  { place: 'rightCollar', picture: 'insignia/ss-collar-patch.webp', on: coat,
    at: [-.046, .81, -.17], facing: [-.595, .731, -.334], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'leftCollar', picture: 'insignia/officer-collar-patch.webp', on: coat,
    at: [-.048, .816, .164], facing: [-.644, .734, .215], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'sleeve', picture: 'insignia/ss-sleeve-eagle.webp', on: coat,
    at: [.05, .68, .38], facing: [-.1, .33, .94], up: [0, 1, 0], width: .12, height: .06, depth: .03 },
]

/**
 * The SS officer's figure in the feldgrau wool greatcoat of an officer of the Waffen-SS, of the cut of his leather coat
 * (owner, 2026-12-03), by the `unit` whose badges he wears.
 */
export const dressSSOfficerOf = soldierDress(Object.fromEntries(coat.map(material =>
  [material, 'nazi-officer/feldgrau/coat.webp'])), { insignia, takenOff })

/**
 * The materials of his model that show a picture, but the armband's he takes off, by the picture each shows; the
 * pixel art of his coat stands for its picture.
 */
const pictured = ['mat_0-2cefef40', 'mat_1-2d1357e0', 'mat_2-33911f20', 'mat_3-2d1357e0', 'mat_4-2d1357e0',
  'mat_6-27d6d780', 'mat_7-2cefef40', 'mat_8-2535cd60', 'mat_9-2cf00a20', 'mat_10-2899ca00', 'mat_13-2cefef40',
  'mat_14-2d1357e0', 'mat_16-2d135560', 'mat_17-27d6dde0']

/**
 * The same greatcoat and badges in his trial pixel art (AR-51, owner, 2026-12-10): every picture of his model cut to
 * half and painted in a few colours (scripts/pixel-pictures.py).
 */
export const dressSSOfficerPixelOf = soldierDress({
  ...Object.fromEntries(pictured.map(material => [`${material}.jpg`, `nazi-officer/pixel-art/${material.split('-')[1]}.webp`])),
  ...Object.fromEntries(coat.map(material => [material, 'nazi-officer/pixel-art/coat.webp'])),
}, { insignia, takenOff })

/** The black leather coat with the party's armband his model was made in, its grey patch taken off. */
export const dressSSOfficerLeatherOf = soldierDress({ 'mat_5-27d6db40.jpg': 'nazi/armband.webp' }, {
  takenOff: ['mat_15-color_0.467440-0.467440-0.467440.jpg'],
})
