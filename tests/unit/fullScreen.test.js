import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'
import { fillScreen } from '/core/io/fullScreen.js'

/** The page's whole screen as the browser gives it, or refuses it: what was asked. */
function fullScreen(t, { refuse = false } = {}) {
  createPageElements()
  const asked = []
  let element = null
  document.documentElement.requestFullscreen = options => {
    asked.push(options)
    if (refuse) return Promise.reject(new TypeError('not allowed'))
    element = document.documentElement
    return Promise.resolve()
  }
  Object.defineProperty(document, 'fullscreenElement', { get: () => element, configurable: true })
  t.after(() => {
    delete document.documentElement.requestFullscreen
    delete document.fullscreenElement
  })
  return { asked }
}

test('a game started by a tap fills the screen once', async t => {
  const { asked } = fullScreen(t)
  fillScreen({ touch: true })
  await Promise.resolve()
  fillScreen({ touch: true })
  assert.equal(asked.length, 1)
})

test('with a mouse the game stays in its window, and a refused screen leaves the game playing', async t => {
  const { asked } = fullScreen(t, { refuse: true })
  fillScreen({ touch: false })
  assert.equal(asked.length, 0)
  fillScreen({ touch: true })
  assert.equal(asked.length, 1)
  // a refusal is no error of the game
  await new Promise(resolve => {
    setImmediate(resolve)
  })
})
