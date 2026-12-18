import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BoxGeometry, Mesh } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

window.happyDOM.setURL('http://localhost:8080/')
const { requestModel, loadedModel } = await import('/core3d/assets/models.js')
const { rurals } = await import('/core3d/actor/buildings/Rural.js')

test('a registered model loads once and incorrect catalogue links fail before a model is downloaded', async t => {
  const requests = []
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    requests.push(url)
    return { scene: new Mesh(new BoxGeometry()), animations: [] }
  })
  const { model } = rurals.corn
  await assert.rejects(requestModel({ ...model, catalogId: 'missing-entry' }), /no public catalogue entry "missing-entry"/)
  await assert.rejects(requestModel({ ...model, file: 'nature/corn/other.glb' }), /"selo-corn" must show "nature\/corn\/other.glb"/)
  assert.deepEqual(requests, [])
  const first = requestModel(model)
  assert.equal(requestModel(model), first)
  assert.equal(await first, loadedModel(model))
  assert.deepEqual(requests, ['/assets/models/nature/corn/model.glb'])
})
