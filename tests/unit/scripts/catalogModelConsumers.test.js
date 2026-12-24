import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalogModelConsumers } from '../../../scripts/catalog-model-consumers.mjs'

test('texture consumers follow registered models, liveries and comparison maps, excluding neighbours and 2D stories', () => {
  const index = [{ id: 'planes', title: 'Avioni', stories: [
    { id: 'first-3d', name: 'Prvi avion', dimension: '3d', catalogGroup: ['Avioni'] },
    { id: 'second-3d', name: 'Drugi avion', dimension: '3d', catalogGroup: ['Avioni'] },
    { id: 'first-3d', name: 'Ravna slika', dimension: '2d', catalogGroup: ['Avioni'] },
    { id: 'prop', name: 'Predmet', dimension: '3d', catalogGroup: ['Scenografija'], modelFile: 'props/item.glb', modelSize: 3 },
    { id: 'legacy', name: 'Veliki avion', dimension: '3d', catalogGroup: ['Avioni'], modelFile: 'aircraft/legacy.glb', modelSize: 5.8 },
    { id: 'descriptor', name: 'Model bez novog ID-a', dimension: '3d', catalogGroup: ['Scenografija'],
      model: { prefix: 'building/', file: 'legacy.glb', size: 2 } },
  ] }]
  const readiness = { models: { first: [{ file: 'aircraft/shared.glb' }], second: [{ file: 'aircraft/shared.glb' }] } }
  const pools = [{ one: { file: 'aircraft/shared.glb', size: 2, liveries: [{ materials: { paint: { map: 'aircraft/camo.webp' } } }] } }]
  const pixelArt = { original: { 'models/aircraft/shared.glb': { paint: 'models/aircraft/art-source/source.webp' },
    'models/unknown.glb': { paint: 'models/unknown/source.webp' } } }
  const result = catalogModelConsumers(index, readiness, pools, pixelArt)
  const refs = ['3d/avioni/drugi-avion', '3d/avioni/prvi-avion']
  assert.deepEqual(result.models['/assets/models/aircraft/shared.glb'], { refs, cap: 512 })
  assert.deepEqual(result.images['/assets/models/aircraft/camo.webp'], { refs, cap: 512 })
  assert.deepEqual(result.images['/assets/models/aircraft/art-source/source.webp'], { refs, cap: 512 })
  assert.deepEqual(result.models['/assets/models/props/item.glb'], { refs: ['3d/scenografija/predmet'], cap: 256 })
  assert.deepEqual(result.models['/assets/models/aircraft/legacy.glb'], { refs: ['3d/avioni/veliki-avion'], cap: 512 })
  assert.deepEqual(result.models['/assets/models/building/legacy.glb'], { refs: ['3d/scenografija/model-bez-novog-id-a'], cap: 256 })
  assert.equal(result.images['/assets/models/unknown/source.webp'], undefined)
})
