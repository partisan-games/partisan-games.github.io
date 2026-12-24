import { BufferAttribute, Matrix4, Skeleton, SkinnedMesh } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const passing = ['uuid', 'id', 'name', 'version', 'userData', '_listeners']
/** The picture of a material the exporter of these figures named `mat_<number>-<picture>`; its texture may still load. */
const pictureOf = ({ name }) => /^mat_\d+-(.+)/.exec(name)?.[1]
/** Whether two materials draw alike: one kind, of the same picture and values. */
function drawAlike(one, other) {
  if (one.type !== other.type || !pictureOf(one) || pictureOf(one) !== pictureOf(other)) return false
  return Object.keys(one).every(key => {
    if (passing.includes(key)) return true
    const a = one[key], b = other[key]
    if (a?.isTexture && b?.isTexture) return a.channel === b.channel
    if (a?.equals && b) return a.equals(b)
    return a === b || typeof a === 'object' && JSON.stringify(a) === JSON.stringify(b)
  })
}

/** The skin `parts` as one, in the place of the first, with the bones of all, each bone once. */
function asOne(parts) {
  const [first] = parts, bones = [], inverses = []
  const boneOf = (bone, inverse) => {
    const known = bones.findIndex((each, i) => each === bone && inverses[i].equals(inverse))
    if (known >= 0) return known
    inverses.push(inverse.clone())
    return bones.push(bone) - 1
  }
  const toFirst = first.bindMatrix.clone().invert()
  const geometry = mergeGeometries(parts.map(({ geometry: own, skeleton, bindMatrix }) => {
    const piece = own.clone(), { skinIndex } = own.attributes
    // each part is laid out in a space of its own, from which its bind matrix takes it to the bones
    if (!bindMatrix.equals(first.bindMatrix)) piece.applyMatrix4(new Matrix4().multiplyMatrices(toFirst, bindMatrix))
    const places = skeleton.bones.map((bone, i) => boneOf(bone, skeleton.boneInverses[i]))
    piece.setAttribute('skinIndex', new BufferAttribute(Uint16Array.from(skinIndex.array, bone => places[bone]), 4))
    return piece
  }))
  if (!geometry) return
  const skin = new SkinnedMesh(geometry, first.material)
  skin.name = first.name
  skin.position.copy(first.position)
  skin.quaternion.copy(first.quaternion)
  skin.scale.copy(first.scale)
  skin.bind(new Skeleton(bones, inverses), first.bindMatrix)
  first.parent.add(skin)
  parts.forEach(part => part.removeFromParent())
}

/**
 * Makes the skinned parts of a figure that are drawn alike one part, as the straps and pouches of a worker, each else a
 * draw of its own, twice with its shadow, and a set of bones sent to the graphics card in every frame. The parts lose
 * their names and materials but the first, so only for a model whose looks dress none of them by its own.
 */
export default function mergeSkins(model) {
  const alike = []
  model.traverse(part => {
    if (!part.isSkinnedMesh || Array.isArray(part.material) || part.material.transparent || part.children.length) return
    const group = alike.find(([first]) => first.parent === part.parent && drawAlike(first.material, part.material))
    if (group) group.push(part)
    else alike.push([part])
  })
  for (const parts of alike) if (parts.length > 1) asOne(parts)
  return model
}
