import { test } from 'node:test'
import assert from 'node:assert/strict'
import Character from '/core/gameplay/bodies/characters/Character.js'
import AimAssist, { aimAssist } from '/core/gameplay/controllers/AimAssist.js'

/** A shooter at the origin facing +x, with `target` standing `ahead` metres away, `aside` metres to its left, on a rise. */
function range({ ahead = 10, aside = 0, rise = 1.5, obstacleAt } = {}) {
  const target = new Character({ x: ahead, z: -aside })
  target.y += rise
  const body = new Character({ targets: [target], reach: 30, ...obstacleAt && { obstacleAt },
    pitchRange: { min: -1, max: 1 } })
  return { body, target }
}

const play = (assist, seconds = 1) => {
  for (let i = 0; i < seconds * 30; i++) assist.update(1 / 30)
}

test('a target ahead draws the aim\'s height onto it, and the shot that follows hits it', () => {
  const { body, target } = range()
  play(new AimAssist(body))
  const { eye } = body
  assert.ok(Math.abs(body.pitch - Math.atan2(target.y - eye.y, target.x - eye.x)) < 1e-6)
  body.attack()
  body.land()
  assert.equal(body.strike.target, target)
})

test('a target a little aside draws the aim toward it only gently', () => {
  const { body } = range({ aside: .8 })
  play(new AimAssist(body), .1)
  assert.ok(body.yaw > 0, 'it turns toward the target, to its left')
  assert.ok(body.yaw <= aimAssist.yaw * .1 + 1e-9, 'no faster than the gentle pull')
})

test('no help for a target outside the cone, hidden, out of reach, or while the mouse aims', () => {
  const cases = [range({ aside: 5 }), range({ obstacleAt: () => 2 }), range({ ahead: 40 })]
  for (const { body } of cases) {
    play(new AimAssist(body))
    assert.equal(body.pitch, 0)
    assert.equal(body.yaw, 0)
  }
  const { body } = range()
  play(new AimAssist(body, { off: () => true }))
  assert.equal(body.pitch, 0)
})

test('the mouse counts as aiming for a second after it last moved, so the help stays off meanwhile', async t => {
  const { createPageElements } = await import('../helpers/dom.js')
  createPageElements()
  const { default: MouseLook } = await import('/core3d/actor/characters/MouseLook.js')
  const look = new MouseLook({ look() {} })
  t.after(() => look.end())
  look.update(1 / 30)
  assert.equal(look.aiming, false, 'not before it moves')
  look.moved.x = 5
  look.update(1 / 30)
  assert.equal(look.aiming, true)
  for (let i = 0; i < 31; i++) look.update(1 / 30)
  assert.equal(look.aiming, false)
})
