import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Makes the parts of a model that never move apart, as a tree's leaf cards, one mesh per material: each part is a
 * draw of its own, as the linden's 58 cards of one leaf. Only a model whose parts no game moves, hides or swaps may be
 * merged; skinned parts and parts of several materials stay as they are.
 */
export default function mergeParts(model) {
  model.updateMatrixWorld(true)
  const toModel = model.matrixWorld.clone().invert()
  const byMaterial = new Map()
  model.traverse(part => {
    if (!part.isMesh || part.isSkinnedMesh || Array.isArray(part.material)) return
    if (!byMaterial.has(part.material)) byMaterial.set(part.material, [])
    byMaterial.get(part.material).push(part)
  })
  for (const [material, parts] of byMaterial) {
    if (parts.length < 2) continue
    const merged = mergeGeometries(parts.map(part =>
      part.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(toModel, part.matrixWorld))))
    // parts whose vertices carry different data cannot be one geometry
    if (!merged) continue
    const mesh = new THREE.Mesh(merged, material)
    mesh.name = parts[0].name
    mesh.castShadow = parts.some(part => part.castShadow)
    mesh.receiveShadow = parts.some(part => part.receiveShadow)
    for (const part of parts) part.removeFromParent()
    model.add(mesh)
  }
  return model
}
