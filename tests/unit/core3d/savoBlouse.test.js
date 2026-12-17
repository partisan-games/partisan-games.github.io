import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import shapeSavoBlouse from '/core3d/actor/derived/ww2/savoBlouse.js'

const seamTriangles = 16

test('Sava\'s closed back takes the folds painted on his blouse, as the cloth around it does', async() => {
  const bytes = await readFile('assets/models/character/soldier/partisan-lowpoly/model.fbx')
  const figure = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  const torso = figure.getObjectByName('Partisan')
  const before = torso.geometry
  shapeSavoBlouse(figure)
  const { geometry } = torso
  assert.notEqual(geometry, before, 'the blouse is shaped')
  assert.equal(geometry.attributes.position.count, before.attributes.position.count)
  assert.deepEqual(geometry.attributes.skinIndex.array, before.attributes.skinIndex.array, 'the skin is kept')
  assert.equal(new Set(geometry.groups.map(({ materialIndex }) => materialIndex)).size, torso.material.length)

  const cloth = torso.material.findIndex(({ name }) => name === 'army.green')
  const { start, count } = geometry.groups.find(({ materialIndex }) => materialIndex === cloth)
  const { uv } = geometry.attributes
  const index = geometry.index.array.slice(start + count - seamTriangles * 3, start + count)
  const areas = []
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i], index[i + 1], index[i + 2]].map(v => [uv.getX(v), uv.getY(v)])
    for (const [u, v] of [a, b, c]) assert.ok(u > 0 && u < 1 && v > 0 && v < 1, `UV inside the map: ${u}, ${v}`)
    areas.push(((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2)
  }
  assert.ok(areas.every(area => area < -1e-6) || areas.every(area => area > 1e-6),
    `each triangle of the back covers the map, none turned over: ${areas.map(area => area.toFixed(6))}`)
})
