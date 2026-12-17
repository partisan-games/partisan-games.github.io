import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createTexturedBuilding } from '/core3d/city.js'

test('a building does not draw its bottom, which lies on the ground', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { geometry, material } = createTexturedBuilding({ width: 4, height: 6, defaultFile: 'wall.jpg' })
  const bottom = geometry.groups.find(({ start }) => geometry.index.array.slice(start, start + 3)
    .every(i => geometry.attributes.position.getY(i) === Math.min(...geometry.attributes.position.array.filter((_, k) => k % 3 === 1))))
  assert.equal(material[bottom.materialIndex].visible, false)
  assert.ok(material.filter((_, i) => i !== bottom.materialIndex).every(side => side.visible))
})

test('a city draws its buildings of one picture together, a mesh for each look within each square', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { cityFromTilemap } = await import('/core3d/mazes/index.js')
  const tilemap = Array.from({ length: 9 }, () => Array(9).fill(1))
  const city = cityFromTilemap({ tilemap, cellSize: 2, textures: ['wall.jpg'], graffitiChance: 0 })
  const meshes = []
  city.traverse(part => part.isMesh && meshes.push(part))
  const drawn = meshes.filter(mesh => mesh.material.visible)
  // 81 buildings in four squares of 4 cells and their edges: walls and roof, one each in each square
  assert.ok(drawn.length <= 9 * 2, `${drawn.length} meshes drawn`)
  assert.equal(new Set(drawn.map(mesh => mesh.material)).size, 2, 'one wall look and one roof look')
})
