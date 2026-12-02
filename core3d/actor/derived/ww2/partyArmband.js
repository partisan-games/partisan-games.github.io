import { outfitTexture } from '/core3d/actor/characters/dressFighter.js'

/** The picture a material of a model from Mixamo names, after its number among the model's materials. */
const pictureOf = material => material.name.replace(/^mat_\d+-/, '')

/** The pictures of the party armband on each model that wears it. */
const armbands = new Set(['278A3880.jpg', '27d6db40.jpg', '27376980.jpg'])

/**
 * The pictures of the decals, the swastika on the right sleeve among them: the rifleman's, the agent's, and the
 * officer's, which lost even its picture and shows a grey patch.
 */
const decals = new Set(['17B14C80.jpg', '17CC50A0.jpg', 'color_0.467440-0.467440-0.467440.jpg'])

const textures = new Map()
const dressed = new WeakMap()
const bared = new WeakMap()

/** `material` of an armband, its picture that of `scripts/prepare-ss-armband.py`. */
function armband(material) {
  if (!dressed.has(material))
    dressed.set(material, Object.assign(material.clone(), { map: outfitTexture('nazi/armband.webp', material.map, textures) }))
  return dressed.get(material)
}

/** `source`, a figure's geometry, without the triangles of its `decal` material whose corners all move with `bone`. */
function withoutDecal(source, decal, bone) {
  if (bared.has(source)) return bared.get(source)
  const joints = source.getAttribute('skinIndex'), weights = source.getAttribute('skinWeight')
  const onBone = vertex => [0, 1, 2, 3].some(i => joints.getComponent(vertex, i) === bone && weights.getComponent(vertex, i) > .5)
  const vertexOf = i => source.index ? source.index.getX(i) : i
  const geometry = source.clone()
  geometry.clearGroups()
  for (const group of source.groups) {
    let { start } = group
    const end = group.start + group.count
    for (let i = group.start; i <= end; i += 3) {
      const kept = i < end && !(decal.has(group.materialIndex) && [0, 1, 2].every(n => onBone(vertexOf(i + n))))
      if (kept) continue
      if (i > start) geometry.addGroup(start, i - start, group.materialIndex)
      start = i + 3
    }
  }
  bared.set(source, geometry)
  return geometry
}

/**
 * The figure `mesh` of the SS or the SD with its party armband's swastika in black in its white disc, where it shows clearly, and
 * without the decal that showed it grey and white on the disc (owner, 2026-12-02).
 */
export default function wearPartyArmband(mesh) {
  mesh.traverse(part => {
    if (!part.isMesh || !Array.isArray(part.material)) return
    const decal = new Set(part.material.flatMap((material, index) => decals.has(pictureOf(material)) ? [index] : []))
    const bone = part.skeleton?.bones.findIndex(each => each.name.replace(':', '') === 'mixamorigRightArm') ?? -1
    if (decal.size && bone >= 0) part.geometry = withoutDecal(part.geometry, decal, bone)
    part.material = part.material.map(material => armbands.has(pictureOf(material)) ? armband(material) : material)
  })
}
