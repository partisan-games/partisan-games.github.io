import { NearestFilter, NearestMipmapLinearFilter } from 'three'
import { outfitTexture } from '/core3d/actor/characters/dressFighter.js'

/**
 * The dress of a figure in its pixel art pictures, `maps` by the names of the materials that show them: each such
 * material in a copy with its picture, sharp, made once for every figure that shares the material.
 */
export default function pixelDress(maps) {
  const textures = new Map()
  const dressed = new WeakMap()
  const pixelArt = material => {
    const file = maps[material.name]
    if (!file) return material
    if (!dressed.has(material)) {
      const map = outfitTexture(file, material.map, textures)
      map.magFilter = NearestFilter
      map.minFilter = NearestMipmapLinearFilter
      dressed.set(material, Object.assign(material.clone(), { map }))
    }
    return dressed.get(material)
  }
  return mesh => mesh.traverse(part => {
    if (part.isMesh) part.material = Array.isArray(part.material) ? part.material.map(pixelArt) : pixelArt(part.material)
  })
}
