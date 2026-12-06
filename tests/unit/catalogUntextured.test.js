import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, MeshStandardMaterial, Texture } from 'three'
import { giveMaps, takeMaps } from '/catalog/untextured.js'

test('a model is bared of its pictures and given them back, also one a dress puts on later', () => {
  const picture = new Texture(), later = new Texture()
  const body = new MeshStandardMaterial({ map: picture }), face = new MeshStandardMaterial()
  const model = new Group().add(new Mesh(undefined, [body, face]))
  const taken = new Map()
  takeMaps(model, taken)
  assert.equal(body.map, null)
  face.map = later
  takeMaps(model, taken)
  assert.equal(face.map, null)
  giveMaps(taken)
  assert.equal(body.map, picture)
  assert.equal(face.map, later)
})
