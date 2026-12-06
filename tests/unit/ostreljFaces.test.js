import test from 'node:test'
import assert from 'node:assert/strict'
import { ostrelj, workerFacesOf } from '/scenes/ostrelj/Main.js'
import { prisonerFaces } from '/core3d/actor/derived/ww2/Prisoner.js'

test('the men of the station in the worker\'s clothes wear all of his faces before one comes again', () => {
  const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]
  const faces = [...workerFacesOf(men).values()]
  const kinds = prisonerFaces.length + 2
  assert.ok(faces.length >= kinds, 'more men than faces, so every face is worn')
  assert.equal(new Set(faces.slice(0, kinds)).size, kinds)
})
