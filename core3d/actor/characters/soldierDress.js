import uniformDress from '/core3d/actor/characters/uniformDress.js'

const standard = { insignia: {} }
const ownFace = {}

/**
 * The dresses of a uniform of uniformDress, one for each unit and face of the soldiers who wear it, made once: its
 * badges, each at its `place`, the unit's own picture where `unit.insignia` has one for that place, the uniform's
 * standard one elsewhere, and none where neither has one, as a place only a unit has a badge on; and the pictures of
 * `face`, by the names of the materials that show them, over the uniform's. Without a unit, the uniform with its
 * standard badges; without a face, the face its pictures have.
 */
export default function soldierDress(maps, { insignia = [], takenOff = [] } = {}) {
  const dresses = new Map()
  return ({ unit = standard, face = ownFace } = {}) => {
    if (!dresses.has(unit)) dresses.set(unit, new Map())
    const ofUnit = dresses.get(unit)
    if (!ofUnit.has(face)) ofUnit.set(face, uniformDress({ ...maps, ...face }, { takenOff, insignia: insignia.flatMap(badge => {
      const picture = unit.insignia[badge.place] ?? badge.picture
      return picture ? [{ ...badge, picture }] : []
    }) }))
    return ofUnit.get(face)
  }
}
