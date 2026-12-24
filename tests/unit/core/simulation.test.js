import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { installFakeFrames } from '../helpers/frames.js'

let Scene

before(async() => {
  createPageElements()
  Scene = (await import('/core/Scene.js')).default
})

test('a scene updates once a drawn frame through the object tree', t => {
  const frames = installFakeFrames()
  const scene = new Scene({ canvas: document.createElement('canvas') })
  t.after(() => scene.end())
  let childUpdates = 0
  scene.add({ update() {}, children: [{ update: () => childUpdates++ }] })
  scene.start()
  frames.step()
  frames.step(1000 / 20)
  assert.equal(childUpdates, 2)
})
