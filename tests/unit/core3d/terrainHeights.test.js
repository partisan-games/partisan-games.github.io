import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'

register('../setup/ammo-node.js', import.meta.url)
let Ammo, createTerrainBodyFromData
const terrain = data => createTerrainBodyFromData({ data, width: 4, depth: 4, mapWidth: 30, mapDepth: 30, minHeight: 0, maxHeight: 5 })

before(async() => {
  const physics = await import('/core3d/physics/index.js')
  await physics.ammoReady
  ;({ Ammo, createTerrainBodyFromData } = physics)
  // Ammo replaces its _malloc with the real one on the first call, which would slip past a mock
  terrain(Array(16).fill(-1))
})

test('a terrain built again with the same heights reuses their copy in the Ammo heap, which cannot be freed', t => {
  const heights = Array.from({ length: 16 }, (_, i) => i % 5)
  const malloc = t.mock.method(Ammo, '_malloc')
  for (let entry = 0; entry < 5; entry++) terrain([...heights])
  assert.equal(malloc.mock.callCount(), 1)
  terrain(heights.map(height => height + .5))
  assert.equal(malloc.mock.callCount(), 2, 'other heights get their own copy')
})

test('a terrain body stands with its middle where it is put, so that squares of land lie side by side', () => {
  const body = createTerrainBodyFromData({ data: Array(16).fill(2), width: 4, depth: 4, mapWidth: 30, mapDepth: 30,
    minHeight: 0, maxHeight: 4, x: 128, z: -64 })
  const origin = body.getWorldTransform().getOrigin()
  assert.deepEqual([origin.x(), origin.y(), origin.z()], [128, 2, -64])
})
