import { test } from 'node:test'
import assert from 'node:assert/strict'
import { village, villageHouses } from '/scenes/kozara/villages.js'

test('a village\'s houses stand near its place, off the road and apart', () => {
  const road = { from: { x: -1000, z: 0 }, to: { x: 1000, z: 0 } }
  const houses = villageHouses({ x: 0, z: 0 }, [road])
  assert.equal(houses.length, village.houses)
  for (const house of houses) {
    assert.ok(Math.hypot(house.x, house.z) <= village.spread)
    assert.ok(Math.abs(house.z) >= village.clear, 'off the road')
    for (const other of houses)
      if (other !== house) assert.ok(Math.hypot(house.x - other.x, house.z - other.z) >= village.apart)
  }
})
