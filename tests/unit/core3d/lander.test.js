import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { createPageElements } from '../helpers/dom.js'

const flight = async() => {
  createPageElements()
  const { default: Lander } = await import('/core3d/objects/Lander.js')
  const platform = { playerOnPlatform: false, position: { y: 0 } }
  const lander = new Lander({ platform, mesh: new Group() })
  // the keys are pressed here, not on a keyboard
  lander.input.end()
  lander.input = { left: false, right: false, down: false, keyPressed: false, end() {} }
  return { lander, platform }
}

test('a lander falls, and its thrust slows the fall at the cost of its fuel', async() => {
  const { lander } = await flight()
  lander.update(1 / 30, 0)
  assert.ok(lander.velocity.y < 0, 'it falls')
  const { fuel } = lander, falling = lander.velocity.y
  lander.input.down = true
  lander.update(1 / 30, 0)
  assert.ok(lander.velocity.y > falling)
  assert.equal(lander.fuel, fuel - 1)
  lander.end()
})

test('a lander touching down too fast breaks, a gentle one lands', async() => {
  const hard = await flight()
  hard.lander.velocity.y = -3
  hard.platform.playerOnPlatform = true
  hard.lander.update(1 / 30, 0)
  assert.equal(hard.lander.broken, true)
  const soft = await flight()
  soft.lander.velocity.y = -1
  soft.platform.playerOnPlatform = true
  soft.lander.update(1 / 30, 0)
  assert.equal(soft.lander.hasLanded, true)
  assert.deepEqual(soft.lander.velocity.toArray(), [0, 0])
})

test('a lander has no arrow up on a touch screen: nothing pushes it down', async() => {
  createPageElements()
  const { default: Lander } = await import('/core3d/objects/Lander.js')
  const lander = new Lander({ platform: { position: { y: 0 } }, mesh: new Group() })
  assert.ok(!lander.input.screen.arrows.includes('up'))
  lander.end()
})
