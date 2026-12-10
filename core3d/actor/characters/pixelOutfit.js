import { DoubleSide, NearestFilter, NearestMipmapLinearFilter } from 'three'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

/**
 * A figure's clothes in its pixel art pictures, `maps` by the names of the materials that show them, as a dress of
 * `(mesh, textures)`: the pictures loaded once into `textures`, which a caller that switches looks shares between them,
 * or else into the outfit's own. `untinted` shows them in their own colours, not the materials', `bothSides` from
 * inside too, as sleeves that open in a step, and `shape` changes the mesh first, as a blouse that closes at the back.
 */
export default function pixelOutfit(maps, { untinted = false, bothSides = false, shape } = {}) {
  const own = new Map()
  return (mesh, textures = own) => {
    shape?.(mesh)
    dressFighter(mesh, maps, textures)
    mesh.traverse(part => {
      if (!part.isMesh) return
      for (const material of [].concat(part.material)) {
        if (!Object.hasOwn(maps, material.name)) continue
        if (untinted) material.color.setHex(0xffffff)
        if (bothSides) material.side = DoubleSide
      }
    })
    for (const file of Object.values(maps)) {
      const map = textures.get(file)
      if (!map) continue
      map.magFilter = NearestFilter
      map.minFilter = NearestMipmapLinearFilter
    }
  }
}
