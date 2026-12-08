import { test } from 'node:test'
import assert from 'node:assert/strict'

const touchPoints = Object.getOwnPropertyDescriptor(navigator, 'maxTouchPoints')
const matchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia')
Object.defineProperty(navigator, 'maxTouchPoints', { value: 1, configurable: true })
Object.defineProperty(window, 'matchMedia', { value: () => ({ matches: true }), configurable: true })

const { default: fpsControlChoice } = await import('/scenes/fpsControlChoice.js')

test('FPS control choice is available only when hybrid input and pointer lock are supported', t => {
  const requestPointerLock = Object.getOwnPropertyDescriptor(document.body, 'requestPointerLock')
  document.body.requestPointerLock = () => {}
  t.after(() => {
    if (requestPointerLock) Object.defineProperty(document.body, 'requestPointerLock', requestPointerLock)
    else delete document.body.requestPointerLock
    if (touchPoints) Object.defineProperty(navigator, 'maxTouchPoints', touchPoints)
    else delete navigator.maxTouchPoints
    if (matchMedia) Object.defineProperty(window, 'matchMedia', matchMedia)
    else delete window.matchMedia
  })

  assert.equal(fpsControlChoice().default, 'mouse')
  delete document.body.requestPointerLock
  assert.equal(fpsControlChoice(), null)
})
