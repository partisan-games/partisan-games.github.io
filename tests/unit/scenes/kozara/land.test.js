import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Land } from '/scenes/kozara/land.js'
import { Mesh, Raycaster, Vector3 } from 'three'
import { heightfield } from '/core3d/terrain/heightfield.js'

const metresPerLat = 111320
// three by two heights, 100 m apart, a degree's thousandth of latitude being about 111 m
const land = new Land({ west: 16, south: 45, north: 45 + 100 / metresPerLat, cols: 3, rows: 2, cell: 100 },
  new Int16Array([0, 100, 200, 300, 400, 500]))

test('the land is as high as its samples, and between them on a slope', () => {
  assert.equal(land.heightAt(-100, -50), 0, 'its north-west corner')
  assert.ok(Math.abs(land.heightAt(100, 50) - 500) < 1, 'its south-east corner')
  assert.equal(land.heightAt(-50, 0), 200, 'halfway between four samples')
  assert.equal(land.heightAt(-1000, -1000), 0, 'its edge beyond it')
})

test('a place stands where its latitude and longitude are, north up the -z', () => {
  const corner = land.place({ lat: 45 + 100 / metresPerLat, lon: 16 })
  assert.ok(Math.abs(corner.x + 100) < 1e-6 && Math.abs(corner.z + 50) < 1e-6)
  const south = land.place({ lat: 45, lon: 16 })
  assert.ok(south.z > corner.z, 'south is down the +z')
})

test('the surface used for contact agrees with both triangles of the rendered mesh', () => {
  const hills = new Land({ west: 16, south: 45, north: 45.001, cols: 3, rows: 3, cell: 100 },
    new Int16Array([0, 60, 10, 70, 90, 80, 20, 95, 40]))
  const drawn = new Mesh(heightfield({ width: hills.width, segments: 1, height: hills.heightAt }))
  for (const [x, z] of [[-50, -40], [0, 0], [40, 60]]) {
    const ray = new Raycaster(new Vector3(x, 100, z), new Vector3(0, -1, 0))
    assert.ok(Math.abs(ray.intersectObject(drawn)[0].point.y - hills.surfaceAt(x, z)) < .001)
  }
})
