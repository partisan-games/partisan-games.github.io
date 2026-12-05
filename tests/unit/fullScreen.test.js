import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'
import { fillScreen, leaveFullScreen } from '/core/io/fullScreen.js'

/** The page's whole screen as the browser gives it, or refuses it: what was asked, and what the page left. */
function fullScreen(t, { refuse = false } = {}) {
  createPageElements()
  const asked = [], left = []
  let element = null
  document.documentElement.requestFullscreen = options => {
    asked.push(options)
    if (refuse) return Promise.reject(new TypeError('not allowed'))
    element = document.documentElement
    return Promise.resolve()
  }
  Object.defineProperty(document, 'fullscreenElement', { get: () => element, configurable: true })
  document.exitFullscreen = () => {
    left.push(element)
    element = null
    return Promise.resolve()
  }
  t.after(() => {
    delete document.documentElement.requestFullscreen
    delete document.fullscreenElement
    delete document.exitFullscreen
  })
  return { asked, left }
}

test('a game started by a tap fills the screen once, and the menu leaves it', async t => {
  const { asked, left } = fullScreen(t)
  fillScreen({ touch: true })
  await Promise.resolve()
  fillScreen({ touch: true })
  assert.equal(asked.length, 1)
  leaveFullScreen()
  leaveFullScreen()
  assert.equal(left.length, 1)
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
