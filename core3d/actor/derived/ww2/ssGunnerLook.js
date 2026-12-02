import { NearestFilter, NearestMipmapLinearFilter } from 'three'
import { outfitTexture } from '/core3d/actor/characters/dressFighter.js'
import wearPartyArmband from './partyArmband.js'

/**
 * The SS gunner's pictures redrawn as pixel art, by the materials that show them, with his second face (owner,
 * 2026-12-03): what he looks like in the games and the catalog unless a look of the catalog dresses him otherwise.
 */
export const pixelMaps = Object.fromEntries([
  ['3359EFA0', 'face-new-identity', [6]],
  ['3754B440', 'trousers', [3, 10, 18]],
  ['278A34A0', 'eyes-new-identity', [15]],
  ['3359AD00', 'canvas-bag', [2]],
  ['37547580', 'tunic', [4, 17, 22]],
  ['278A3DA0', 'helmet', [5, 11, 13]],
].flatMap(([source, map, slots]) => slots.map(slot =>
  [`mat_${slot}-${source}.jpg`, `german-machine-gunner/german-heavy-pixel-art/${map}.webp`])))

const textures = new Map()
const dressed = new WeakMap()

/** `material` in its pixel art picture, one copy for every figure that shares it. */
function pixelArt(material) {
  const file = pixelMaps[material.name]
  if (!file) return material
  if (!dressed.has(material)) {
    const map = outfitTexture(file, material.map, textures)
    map.magFilter = NearestFilter
    map.minFilter = NearestMipmapLinearFilter
    dressed.set(material, Object.assign(material.clone(), { map }))
  }
  return dressed.get(material)
}

/** The SS gunner's figure `mesh` in pixel art, his party armband's swastika black in its white disc. */
export default function dressSSGunner(mesh) {
  mesh.traverse(part => {
    if (part.isMesh) part.material = Array.isArray(part.material) ? part.material.map(pixelArt) : pixelArt(part.material)
  })
  wearPartyArmband(mesh)
}
