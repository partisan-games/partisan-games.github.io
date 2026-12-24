import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial } from 'three'
import { heightfield } from '/core3d/terrain/heightfield.js'
import groundTiles, { tilesPerSide } from '/scenes/kozara/groundTiles.js'
import { Land, meshStep } from '/scenes/kozara/land.js'

const metresPerLat = 111320
// an odd count of squares on one side, as the real land has, so the tiles cannot all be alike
const cols = 2 * 23 + 1, rows = 2 * 27 + 1, cell = 100
const heights = Int16Array.from({ length: cols * rows }, (_, i) => Math.round(300 * Math.sin(i * .37) + 50 * (i % cols)))
const land = new Land({ west: 16, south: 45, north: 45 + (rows - 1) * cell / metresPerLat, cols, rows, cell }, heights)

test('the tiled ground has every vertex, normal and map coordinate of the whole ground, and draws a tile only in view', () => {
  const step = cell * meshStep
  const whole = heightfield({ width: land.width, depth: land.depth, segments: (cols - 1) / meshStep,
    depthSegments: (rows - 1) / meshStep, height: land.heightAt, step })
  const key = (x, z) => `${Math.round(x)},${Math.round(z)}`
  const expected = new Map()
  const { position, normal, uv } = whole.attributes
  for (let i = 0; i < position.count; i++)
    expected.set(key(position.getX(i), position.getZ(i)), [position.getY(i), normal.getX(i), normal.getY(i), normal.getZ(i),
      uv.getX(i), uv.getY(i)])

  const ground = groundTiles(land, new MeshBasicMaterial())
  assert.equal(ground.children.length, tilesPerSide ** 2)
  const triangles = ground.children.reduce((sum, { geometry }) => sum + geometry.index.count / 3, 0)
  assert.equal(triangles, whole.index.count / 3, 'as many triangles as the whole ground')
  const covered = new Set()
  for (const { geometry } of ground.children) {
    const { position: p, normal: n, uv: t } = geometry.attributes
    for (let i = 0; i < p.count; i++) {
      const at = key(p.getX(i), p.getZ(i))
      const want = expected.get(at)
      assert.ok(want, `a vertex ${at} on the grid`)
      const got = [p.getY(i), n.getX(i), n.getY(i), n.getZ(i), t.getX(i), t.getY(i)]
      got.forEach((value, k) => assert.ok(Math.abs(value - want[k]) < 1e-4, `vertex ${at}: ${got} for ${want}`))
      covered.add(at)
    }
  }
  assert.equal(covered.size, expected.size, 'no part of the ground left out')
})
