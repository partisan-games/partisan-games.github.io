import { test } from 'node:test'
import assert from 'node:assert/strict'
import facesInTurn from '/core3d/actor/characters/facesInTurn.js'
import { createPageElements } from '../../helpers/dom.js'

test('men of one model wear all its faces before one comes again, each model counted apart, others as they are', () => {
  const rifleman = { name: 'rifleman' }, gunner = { name: 'gunner' }, officer = { name: 'officer' }
  const faced = facesInTurn(new Map([[rifleman, ['a', 'b', 'c']], [gunner, ['x', 'y']]]))
  const worn = [rifleman, gunner, rifleman, officer, rifleman, gunner, rifleman, gunner].map(faced)
  assert.deepEqual(worn.filter(man => man.name === 'rifleman').map(man => man.dress), ['a', 'b', 'c', 'a'])
  assert.deepEqual(worn.filter(man => man.name === 'gunner').map(man => man.dress), ['x', 'y', 'x'])
  assert.equal(worn[3], officer)
  assert.equal(rifleman.dress, undefined, 'the description itself stays undressed')
})

test('the camp\'s guards of one model come in each of its faces of the look book', async() => {
  createPageElements()
  const { guardFaces, soldiers } = await import('/scenes/crveni-krst/Main.js')
  const faced = guardFaces()
  const [gunner, ssRifleman, rifleman] = soldiers
  for (const guard of [gunner, ssRifleman, rifleman])
    assert.notEqual(faced(guard).dress, faced(guard).dress, `${guard.model.file} changes his face`)
})

test('the camp\'s guards load no clip of a pistol, which no guard of theirs holds (owner)', async() => {
  createPageElements()
  const { soldiers } = await import('/scenes/crveni-krst/Main.js')
  const { modelsOf } = await import('/core3d/actor/characters/withClips.js')
  assert.doesNotMatch(JSON.stringify(modelsOf(soldiers)), /Pistol/)
})

test('the camp\'s guards are the full German models, seen up close, not the low-poly body (owner)', async() => {
  createPageElements()
  const { soldiers } = await import('/scenes/crveni-krst/Main.js')
  const { meshModel } = await import('/core3d/actor/derived/ww2/GermanLowpoly.js')
  for (const { model } of soldiers) assert.notEqual(model.file, meshModel.file)
})
