import { outfitTexture } from '/core3d/actor/characters/dressFighter.js'
import { pixelate } from '/core3d/assets/pixelArt.js'

const dresses = new WeakMap()

function dressDrawn(part, prepare) {
  if (Array.isArray(part.material)) {
    const drawn = new Set(part.geometry.groups.filter(group => group.count > 0).map(group => group.materialIndex))
    part.material = part.material.map((material, index) => drawn.has(index) ? prepare(material) : material)
  } else part.material = prepare(part.material)
}

/** A piece put back on gets the body's current pictures only when it is actually worn. */
export function dressWornPiece(body, piece) {
  for (const prepare of dresses.get(body) ?? []) dressDrawn(piece, prepare)
}

/**
 * The dress of a figure in its pixel art pictures, `maps` by the names of the materials that show them: each such
 * material in a copy with its picture, sharp, made once for every figure that shares the material.
 */
export default function pixelDress(maps, { untinted = false } = {}) {
  const textures = new Map()
  const dressed = new WeakMap()
  const pixelArt = material => {
    const file = maps[material.name]
    if (!file) return material
    if (!dressed.has(material)) {
      const map = outfitTexture(file, material.map, textures)
      pixelate(map)
      const painted = Object.assign(material.clone(), { map })
      if (untinted) painted.color.setHex(0xffffff)
      dressed.set(material, painted)
    }
    return dressed.get(material)
  }
  return mesh => mesh.traverse(part => {
    if (!part.isMesh) return
    if (!dresses.has(part)) dresses.set(part, new Set())
    dresses.get(part).add(pixelArt)
    dressDrawn(part, pixelArt)
  })
}
