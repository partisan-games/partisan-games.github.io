import { test } from 'node:test'
import assert from 'node:assert/strict'
import { heightfield } from '/core3d/terrain/heightfield.js'

const hills = (x, z) => 4 * Math.sin(x / 7) + 3 * Math.cos(z / 5)

/** The normal of the vertex of `geometry` at `x, z`. */
function normalAt(geometry, x, z) {
  const { position, normal } = geometry.attributes
  for (let i = 0; i < position.count; i++)
    if (Math.abs(position.getX(i) - x) < 1e-6 && Math.abs(position.getZ(i) - z) < 1e-6)
      return [normal.getX(i), normal.getY(i), normal.getZ(i)]
  throw new Error(`no vertex at ${x}, ${z}`)
}

test('every vertex stands on the height, about the centre', () => {
  const geometry = heightfield({ width: 20, depth: 10, segments: 4, depthSegments: 2, centre: { x: 100, z: -50 }, height: hills })
  const { position } = geometry.attributes
  assert.equal(position.count, 5 * 3)
  for (let i = 0; i < position.count; i++)
    assert.ok(Math.abs(position.getY(i) - hills(position.getX(i), position.getZ(i))) < 1e-5)
  geometry.computeBoundingBox()
  assert.deepEqual([geometry.boundingBox.min.x, geometry.boundingBox.max.z], [90, -45])
})

test('two pieces with normals from the heights meet without a seam of light, from their triangles they do not', () => {
  const piece = (x, step) => heightfield({ width: 10, segments: 5, centre: { x, z: 0 }, height: hills, step })
  const [left, right] = [piece(0, 2), piece(10, 2)]
  assert.deepEqual(normalAt(left, 5, 1).map(n => n.toFixed(6)), normalAt(right, 5, 1).map(n => n.toFixed(6)))
  const [faceLeft, faceRight] = [piece(0), piece(10)]
  assert.notDeepEqual(normalAt(faceLeft, 5, 1).map(n => n.toFixed(6)), normalAt(faceRight, 5, 1).map(n => n.toFixed(6)))
})
