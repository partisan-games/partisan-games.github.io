import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'

const calls = []
let BattleView
before(async() => {
  createPageElements()
  // the game canvas records what the preview draws on it
  const record = name => (...values) => calls.push([name, ...values])
  document.getElementById('canvas-2d').getContext = () => new Proxy({}, { get: (_, name) => record(name) })
  ;({ default: BattleView } = await import('/scenes/german-advance/BattleView.js'))
})

test('the preview gives the game canvas back empty, so an opened game never shows the battle', () => {
  const view = new BattleView({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), drawImage() {} }) })
  view.scene = { seek() {}, render() {} }
  view.meadow = { draw() {}, drawTufts() {} }
  view.drawBattle(10, 1)
  assert.equal(calls.at(-1)[0], 'clearRect')
})

test('the preview draws the battle no larger than it shows it, however large the screen', () => {
  const canvas = document.getElementById('canvas-2d')
  Object.assign(canvas, { width: 1920, height: 1080 })
  const view = new BattleView({ getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), drawImage() {} }) })
  view.scene = { seek() {}, render() {} }
  view.meadow = { draw() {}, drawTufts() {} }
  calls.length = 0
  view.drawBattle(10, 1.25)
  assert.deepEqual(calls.find(([name]) => name === 'scale'), ['scale', 1.25, 1.25])
  assert.deepEqual(calls.at(-1), ['clearRect', 0, 0, 600, 338])
})
