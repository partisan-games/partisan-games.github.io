import partisans from './partisans.js'
import germans from './germans.js'
import italians from './italians.js'
import chetniks from './chetniks.js'

/**
 * The look book: every character a 3D game makes, by name, with its looks and the options chosen apart from them. The
 * catalogue shows it and the games choose from it by name, so a look dropped from it is gone from the whole project.
 * A look is a figure, `model` with its `weapon`, and its clothes: `outfit`, `hatColor`, `dress` and `pixelMaps`, or
 * `dressOf` the values of the choices of its options, or it is whole `make` of them. An option with `wear` is worn over
 * a look instead.
 */
export const lookBook = { ...partisans, ...germans, ...italians, ...chetniks }

/** `look` of the values of `chosen`, each option's choice or else its first: its dress, or the whole look it makes. */
function ofChoices(look, chosen) {
  if (!look.dressOf && !look.make) return look
  const values = Object.fromEntries(chosen.map(([option, choice]) => [option.id, (choice ?? option.choices[0]).value]))
  return look.make ? { ...look, ...look.make(values) } : { ...look, dress: look.dressOf(values) }
}

// each look with its choices made once, so every figure in it shares its pictures
const made = new Map()

/**
 * The look `lookId` of `character` in the book, with `choices` of its options by their ids, `{ face: 'brka' }`: a look or
 * choice no longer in the book is its default, the first, so a game that asks for a dropped one gets the default.
 */
export function figureOf(character, lookId, choices = {}) {
  const entry = lookBook[character]
  if (!entry) throw new Error(`No character ${character} in the look book`)
  const look = entry.looks.find(({ id }) => id === lookId) ?? entry.looks[0]
  const chosen = entry.options.map(option => [option, Object.hasOwn(choices, option.id)
    ? option.choices.find(({ id }) => id === choices[option.id]) ?? option.choices[0] : undefined])
  const key = [character, look.id, ...chosen.map(([, choice]) => choice?.id)].join('|')
  if (!made.has(key)) made.set(key, chosen.reduce((dressed, [option, choice]) => choice && option.wear
    ? option.wear(dressed, choice.value) : dressed, ofChoices(look, chosen)))
  return made.get(key)
}

/**
 * `description`, a character's body as its module gives it, dressed in the look `lookId` of `character` with `choices`,
 * as `figureOf` takes them: the module gives no dress, so a game wears only a look of the book.
 */
export const dressedAs = (description, character, lookId, choices) =>
  ({ ...description, dress: figureOf(character, lookId, choices).dress })

/** The look `lookId` of `character` in each of its faces in the book, its own first, for a level to give in turn. */
export const facesOf = (character, lookId) => lookBook[character].options.find(({ id }) => id === 'face').choices
  .map(({ id }) => figureOf(character, lookId, { face: id }))

/** A level's generic figures use every available face before repeating, across outfits of the same body. */
export function faceIdsInTurn() {
  const given = new Map()
  return (character, lookId) => {
    const look = figureOf(character, lookId)
    const faces = lookBook[character].options.find(({ id }) => id === 'face')?.choices
    if (!faces?.length) return undefined
    const key = look.model.file
    const count = given.get(key) ?? 0
    given.set(key, count + 1)
    return faces[count % faces.length].id
  }
}

/** Full looks, with the same face sequence; an explicitly selected identity stays as selected. */
export function faceSequence() {
  const next = faceIdsInTurn()
  return (character, lookId, choices = {}) => figureOf(character, lookId,
    Object.hasOwn(choices, 'face') ? choices : { ...choices, face: next(character, lookId) })
}
