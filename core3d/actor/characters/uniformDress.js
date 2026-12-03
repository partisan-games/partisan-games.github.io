import pixelDress from '/core3d/actor/characters/pixelDress.js'
import takeOff from '/core3d/actor/characters/takeOff.js'
import wearInsignia from '/core3d/actor/characters/wearInsignia.js'

/**
 * The dress of a figure in a uniform: its pictures, `maps` by the names of the materials that show them, sharp; the
 * badges of wearInsignia sewn on (`insignia`); and the parts of its materials named in `takenOff`, which the uniform has
 * not, taken off.
 */
export default function uniformDress(maps, { insignia = [], takenOff = [] } = {}) {
  const pictures = pixelDress(maps)
  return mesh => {
    pictures(mesh)
    wearInsignia(mesh, insignia)
    takeOff(mesh, takenOff)
  }
}
