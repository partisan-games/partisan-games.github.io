import { Matrix4, Quaternion, Vector3 } from 'three'

/**
 * The points of `skin` that its bone `name` moves most, but those drawn with the material or materials named `without`, where they
 * are in the upright figure: as its bones hold them now, if `posed`, so that gear on that bone sits on them in any
 * pose, or as modelled.
 */
export function bonePoints(skin, name, { without, posed = false } = {}) {
  const { geometry, skeleton } = skin
  const bone = skeleton.bones.findIndex(bone => bone.name === name)
  const { position, skinIndex, skinWeight } = geometry.attributes
  const skipped = new Set()
  for (const { start, count, materialIndex } of geometry.groups)
    if ([].concat(without).includes([].concat(skin.material)[materialIndex]?.name))
      for (let i = start; i < start + count; i++) skipped.add(geometry.index ? geometry.index.getX(i) : i)
  const points = []
  for (let i = 0; i < position.count; i++)
    for (let k = 0; k < 4; k++)
      if (!skipped.has(i) && skinIndex.getComponent(i, k) === bone && skinWeight.getComponent(i, k) > .5) {
        const point = new Vector3().fromBufferAttribute(position, i)
        points.push((posed ? skin.applyBoneTransform(i, point) : point).applyMatrix4(skin.matrixWorld))
      }
  return points
}

/** Where the Mixamo figure of `skin` faces, level: where its toes point, both feet together, as each turns out a little. */
export function faceOf(skin) {
  const place = name => skin.skeleton.bones.find(bone => bone.name === name).getWorldPosition(new Vector3())
  const toes = side => place(`mixamorig${side}ToeBase`).sub(place(`mixamorig${side}Foot`))
  return toes('Left').add(toes('Right')).setY(0).normalize()
}

/** Puts `gear` on the bone `name` of `skin`, where the world matrix `placed` puts it, so that it follows that bone. */
export function wear(skin, name, gear, placed) {
  const bone = skin.skeleton.bones.find(bone => bone.name === name)
  new Matrix4().copy(bone.matrixWorld).invert().multiply(placed).decompose(gear.position, gear.quaternion, gear.scale)
  bone.add(gear)
}

/** Where `bone` is and how it turns, in metres whatever its scale: its +Y up and +Z forward, for a Mixamo head. */
export const boneFrame = bone => new Matrix4().compose(bone.getWorldPosition(new Vector3()),
  bone.getWorldQuaternion(new Quaternion()), new Vector3(1, 1, 1))
