import { test } from 'node:test'
import assert from 'node:assert/strict'
import { grassCover } from '/scenes/dalmatia/groundMaterial.js'
import { tileHeights, tileMesh, tiles } from '/scenes/dalmatia/terrain.js'

test('Dalmatian grass leaves the driven track and cliffs bare, but grows across gentle ground', () => {
  let green = 0, bare = 0
  for (let z = -100; z <= 100; z += 10) for (let x = -100; x <= 100; x += 10) {
    assert.equal(grassCover(x, z, 1, 2), 0, 'the wheel tracks remain limestone')
    assert.equal(grassCover(x, z, .4, 30), 0, 'steep faces remain exposed limestone')
    const cover = grassCover(x, z, 1, 20)
    assert.ok(cover >= 0 && cover <= 1)
    if (cover > .6) green++
    if (cover < .2) bare++
  }
  assert.ok(green > 0 && bare > 0, 'the grazing land has broad grass and stone patches')
})

test('neighbouring rendered terrain squares share height and grass at their joining edge', () => {
  const height = (x, z) => x * .01 + Math.sin(z / 20)
  const cover = (x, z, up) => grassCover(x, z, up, 20)
  const squares = [0, tiles.size].map(x => {
    const centre = { x, z: 0 }
    return tileMesh(tileHeights(height, centre), height, centre, 0, (_y, colour) => colour.set(0xffffff), undefined, cover)
  })
  const edges = squares.map((mesh, side) => {
    const { position, grassCover: grass } = mesh.geometry.attributes
    const vertices = []
    for (let i = 0; i < position.count; i++)
      if (Math.abs(position.getX(i) - (side ? -1 : 1) * tiles.size / 2) < .001)
        vertices.push([position.getZ(i), position.getY(i), grass.getX(i)])
    return vertices.sort((a, b) => a[0] - b[0])
  })
  assert.equal(edges[0].length, tiles.size / tiles.drawn + 1)
  assert.equal(edges[1].length, edges[0].length)
  for (let i = 0; i < edges[0].length; i++)
    for (let channel = 0; channel < 3; channel++)
      assert.ok(Math.abs(edges[0][i][channel] - edges[1][i][channel]) < .000001)
  for (const mesh of squares) {
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
})
