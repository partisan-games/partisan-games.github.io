import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Land } from '/scenes/kozara/land.js'
import { infantry, infantryAround } from '/scenes/kozara/infantry.js'
import KozaraScene from '/scenes/kozara/Main.js'

const metresPerLat = 111320
// flat land 6 km square, 100 m high
const land = new Land({ west: 16, south: 45, north: 45 + 6000 / metresPerLat, cols: 61, rows: 61, cell: 100 },
  new Int16Array(61 * 61).fill(100))
const middle = { lat: 45 + 3000 / metresPerLat, lon: 16.04 }

test('the ring\'s infantry stands round its village on every side, out of its streets, on the ground, facing the hills', () => {
  const soldiers = infantryAround(land, middle, { ...middle, lon: middle.lon + .02 })
  assert.equal(soldiers.length, infantry.companies * infantry.ranks * infantry.files)
  const at = land.place(middle)
  const distances = soldiers.map(({ x, z }) => Math.hypot(x - at.x, z - at.z))
  assert.ok(Math.min(...distances) > infantry.near - infantry.files * infantry.apart, 'none on the guns')
  assert.ok(Math.max(...distances) < infantry.far + infantry.files * infantry.apart, 'all near the battle')
  for (const side of [[1, 0], [-1, 0], [0, 1], [0, -1]])
    assert.ok(soldiers.some(({ x, z }) => (x - at.x) * side[0] + (z - at.z) * side[1] > infantry.near), 'on every side')
  for (const soldier of soldiers) {
    assert.equal(soldier.y, 100)
    assert.ok(Math.abs(soldier.yaw) < 1e-6, 'facing east, to the hills')
  }
})

test('a hand bomb fells the riflemen by its burst and not those of a company off', () => {
  const soldiers = infantryAround(land, middle, { ...middle, lon: middle.lon + .02 })
  const [first] = soldiers, last = soldiers.at(-1)
  KozaraScene.prototype.bombed.call({ targets: soldiers }, { x: first.x, y: 100, z: first.z })
  assert.ok(!first.alive, 'felled')
  assert.ok(last.alive, 'untouched')
})
