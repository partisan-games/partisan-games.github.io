import { Group, InstancedMesh, Matrix4, Vector3 } from 'three'

const matrix = new Matrix4(), position = new Vector3()

/**
 * Copies of `model` at `placements`, world matrices, drawn as one InstancedMesh for each visible mesh of it, so a
 * wood or a line of track is a few draws. `colors`, one for each placement, shade the copies. With `tile`, the
 * copies are split into squares of that size on the ground, one of them centred on the origin, so the camera and the
 * sun skip the squares out of view.
 * Each batch keeps its part's name, shadows and draw order unless `castShadow` or `receiveShadow` is given.
 */
export function instancedCopies(model, placements, { colors, tile, castShadow, receiveShadow } = {}) {
  const group = new Group()
  if (!placements.length) return group
  const squares = tile
    ? Map.groupBy(placements.keys(), i => {
      position.setFromMatrixPosition(placements[i])
      return `${Math.round(position.x / tile)} ${Math.round(position.z / tile)}`
    }).values()
    : [[...placements.keys()]]
  model.updateMatrixWorld(true)
  const parts = []
  model.traverse(part => {
    if (part.isMesh && part.visible) parts.push(part)
  })
  for (const square of squares)
    for (const part of parts) {
      const batch = new InstancedMesh(part.geometry, part.material, square.length)
      batch.name = part.name
      batch.castShadow = castShadow ?? part.castShadow
      batch.receiveShadow = receiveShadow ?? part.receiveShadow
      batch.renderOrder = part.renderOrder
      square.forEach((index, i) => {
        batch.setMatrixAt(i, matrix.multiplyMatrices(placements[index], part.matrixWorld))
        if (colors) batch.setColorAt(i, colors[index])
      })
      batch.computeBoundingSphere()
      group.add(batch)
    }
  return group
}
