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
  view.drawBattle(10)
  assert.equal(calls.at(-1)[0], 'clearRect')
})
