import { DynamicDrawUsage, InstancedMesh, Matrix4 } from 'three'
import * as partNames from '/core3d/assets/partNames.js'

/** Draw repeated tracked wheels together while their original pivots keep independent motion and attachments. */
export default function instanceTankWheels(root) {
  const groups = new Map()
  root.traverse(part => {
    if (!part.isMesh || part.isSkinnedMesh || part.isInstancedMesh || part.userData.instancedWheelSource ||
      Array.isArray(part.material) || !part.visible) return
    let pivot = part
    while (pivot !== root && !pivot.userData.trackSide) pivot = pivot.parent
    if (pivot === root || !partNames.isWheel(pivot.name)) return
    const key = part.geometry.uuid + '/' + part.material.uuid
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(part)
  })
  const sets = []
  for (const parts of groups.values()) {
    if (parts.length < 2 || parts[0].material.transparent) continue
    const first = parts[0]
    const original = first.material
    const batch = new InstancedMesh(first.geometry, first.material, parts.length)
    batch.name = 'rolling-wheels'
    batch.castShadow = parts.some(part => part.castShadow)
    batch.receiveShadow = parts.some(part => part.receiveShadow)
    batch.instanceMatrix.setUsage(DynamicDrawUsage)
    root.add(batch)
    for (const part of parts) {
      part.userData.instancedWheelSource = true
      // Hide only this mesh's drawing; child attachments retain their visibility.
      part.material = part.material.clone()
      part.material.visible = false
    }
    sets.push({ batch, parts, original })
  }
  if (!sets.length) return null
  const inverse = new Matrix4(), local = new Matrix4()
  const update = () => {
    root.updateWorldMatrix(true, true)
    inverse.copy(root.matrixWorld).invert()
    for (const { batch, parts } of sets) {
      parts.forEach((part, index) => batch.setMatrixAt(index, local.multiplyMatrices(inverse, part.matrixWorld)))
      batch.instanceMatrix.needsUpdate = true
      batch.computeBoundingSphere()
      batch.computeBoundingBox()
    }
  }
  update()
  return {
    update,
    dispose() {
      for (const { batch, parts, original } of sets) {
        for (const part of parts) {
          part.material.dispose()
          part.material = original
          delete part.userData.instancedWheelSource
        }
        batch.removeFromParent()
        batch.dispose()
      }
    },
  }
}
