import test from 'node:test'
import assert from 'node:assert/strict'
import { workerFacesOf } from '/scenes/ostrelj/men.js'
import { ostrelj } from '/scenes/ostrelj/settings.js'
import { prisonerFaces } from '/core3d/actor/derived/ww2/Prisoner.js'

test('the men of the station in the worker\'s clothes wear all of his faces before one comes again', () => {
  const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]
  const faces = [...workerFacesOf(men).values()]
  const kinds = prisonerFaces.length + 2
  assert.ok(faces.length >= kinds, 'more men than faces, so every face is worn')
  assert.equal(new Set(faces.slice(0, kinds)).size, kinds)
})

test('the German riflemen of the ambushes wear both faces in both clothes before one look comes again', async() => {
  const { germanDressOf } = await import('/scenes/ostrelj/enemies.js')
  const dresses = [0, 1, 2, 3].map(germanDressOf)
  assert.equal(new Set(dresses).size, 4)
  assert.equal(germanDressOf(4), dresses[0])
})
