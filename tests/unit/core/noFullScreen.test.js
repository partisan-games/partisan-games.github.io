import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

test('starting and continuing do not request browser full screen', async t => {
  const touchDescriptor = Object.getOwnPropertyDescriptor(window, 'ontouchstart')
  Object.defineProperty(window, 'ontouchstart', { configurable: true, value: null })
  t.after(() => {
    if (touchDescriptor) Object.defineProperty(window, 'ontouchstart', touchDescriptor)
    else delete window.ontouchstart
  })

  createPageElements()
  const { default: Scene } = await import('/core/Scene.js')
  const fullscreenEnabled = Object.getOwnPropertyDescriptor(document, 'fullscreenEnabled')
  const fullscreenElement = Object.getOwnPropertyDescriptor(document, 'fullscreenElement')
  Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true })
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => null })
  let requests = 0
  document.documentElement.requestFullscreen = () => {
    requests++
    return Promise.resolve()
  }
  t.after(() => {
    delete document.documentElement.requestFullscreen
    if (fullscreenEnabled) Object.defineProperty(document, 'fullscreenEnabled', fullscreenEnabled)
    else delete document.fullscreenEnabled
    if (fullscreenElement) Object.defineProperty(document, 'fullscreenElement', fullscreenElement)
    else delete document.fullscreenElement
  })

  const scene = new Scene({ canvas: document.createElement('canvas') })
  t.after(() => scene.end())
  await scene.play()
  assert.equal(requests, 0)

  scene.pause()
  document.getElementById('continue').click()
  await new Promise(resolve => {
    setImmediate(resolve)
  })

  assert.equal(scene.gameLoop.isPaused, false)
  assert.equal(requests, 0)
})
