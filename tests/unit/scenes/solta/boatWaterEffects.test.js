import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'

let WaterEffects
before(async() => {
  createPageElements()
  WaterEffects = (await import('/scenes/solta/WaterEffects.js')).default
})

function setup() {
  const session = { state: 'running', clock: { now: 0 } }
  const effects = new WaterEffects({ session, coast: {}, viewLeft: () => 0, splashWidth: 60 })
  const boat = { x: 120, y: 200, width: 100, height: 30, visible: true, dead: false }
  return { effects, session, boat }
}

test('wake spacing follows traveled distance and marks stay in world space', () => {
  const { effects, boat } = setup()
  effects.trail(boat, { x: 0, y: 200 }, 1)
  assert.equal(effects.wake.wakeIndex, 10)
  const positions = effects.wake.wakes.slice(0, 10).map(mark => [mark.x, mark.y])
  boat.x = 0
  effects.update(.1)
  assert.deepEqual(effects.wake.wakes.slice(0, 10).map(mark => [mark.x, mark.y]), positions)
  effects.trail(boat, { x: 120, y: 200 }, 1)
  assert.ok(effects.wake.wakes[10].x > boat.x, 'reverse travel leaves foam behind its direction of motion')
})

test('stationary boats emit nothing; effects pause, expire and reuse bounded storage', () => {
  const { effects, boat, session } = setup()
  effects.trail(boat, boat, 1)
  assert.equal(effects.wake.wakeIndex, 0)
  for (let i = 0; i < 100; i++) effects.hit(i, 200, i % 2 === 0)
  assert.equal(effects.hits.length, 24)
  assert.equal(effects.splashes.length, 24, 'a hit on the water splashes, from bounded storage too')
  assert.ok(effects.splashes.every(splash => splash.visible))
  session.state = 'paused'
  effects.update(10)
  assert.ok(effects.hits.every(hit => hit.life === .35))
  assert.ok(effects.splashes.every(splash => splash.visible), 'a splash waits out the pause')
  session.state = 'running'
  effects.update(1)
  assert.ok(effects.hits.every(hit => hit.life === 0))
  assert.ok(effects.splashes.every(splash => !splash.visible))
})
