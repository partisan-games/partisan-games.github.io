import { test, before } from 'node:test'
import assert from 'node:assert/strict'

// the part of the page a phone's screen shows, as its browser measures it; happy-dom has none
const view = Object.assign(new EventTarget(), { offsetLeft: 0, offsetTop: 0, width: 800, height: 360 })
let displayArea, onDisplayResize, fitToDisplay

before(async() => {
  Object.defineProperty(window, 'visualViewport', { value: view, configurable: true })
  ;({ displayArea, onDisplayResize, fitToDisplay } = await import('/core/io/display.js'))
})

const cssOf = key => document.documentElement.style.getPropertyValue(`--screen-${key}`)

test('a screen of a new size is told once, however many of its events come, and its canvases take it', t => {
  const sizes = []
  t.after(onDisplayResize(area => sizes.push([area.width, area.height])))
  Object.assign(view, { width: 640.4, height: 300 })
  view.dispatchEvent(new Event('resize'))
  view.dispatchEvent(new Event('resize'))
  window.dispatchEvent(new Event('resize'))
  assert.deepEqual(sizes, [[640.4, 300]])
  const canvas = { width: 0, height: 0 }
  fitToDisplay(canvas)
  assert.deepEqual(canvas, { width: 640, height: 300 })
})

test('after a quick row of turns and zooms the game stands in the last screen, and one only moved moves its frame', t => {
  const sizes = []
  t.after(onDisplayResize(area => sizes.push(area.width)))
  for (const [width, height] of [[360, 800], [800, 360], [400, 180]]) {
    Object.assign(view, { width, height })
    view.dispatchEvent(new Event('resize'))
  }
  assert.deepEqual(sizes, [360, 800, 400])
  assert.deepEqual([cssOf('width'), cssOf('height')], ['400px', '180px'])

  Object.assign(view, { offsetLeft: 120, offsetTop: 40 })
  view.dispatchEvent(new Event('scroll'))
  assert.deepEqual(displayArea(), { left: 120, top: 40, width: 400, height: 180 })
  assert.deepEqual([cssOf('left'), cssOf('top')], ['120px', '40px'])
  assert.equal(sizes.length, 3, 'a moved screen keeps its size, so nothing is drawn anew')
})

test('one that stopped listening hears no more of the screen', () => {
  let heard = 0
  const stop = onDisplayResize(() => heard++)
  stop()
  view.width++
  view.dispatchEvent(new Event('resize'))
  assert.equal(heard, 0)
})
