import test from 'node:test'
import assert from 'node:assert/strict'
import BattleFeedback from '/core/actor/effects/BattleFeedback.js'

const setup = () => {
  const clock = { now: 0 }
  const body = { x: 0, y: 1, vx: 0, size: { length: 6, height: 2 }, shotsFired: 0, hitsTaken: 0, alive: true,
    get dead() {
      return !this.alive
    }, muzzle: { x: 3, y: 1.5 }, shells: 10 }
  const feedback = new BattleFeedback({ units: () => [body], flies: () => false, clock, layers: { ground: 0, effect: 1 },
    projection: { point: ({ x, y }) => ({ x: x * 10, y: -y * 10 }), length: metres => metres * 10 } })
  feedback.update()
  return { feedback, body, clock }
}
const kinds = feedback => feedback.effects.map(({ kind }) => kind)

test('a shell fired flashes and smokes at the muzzle, a hit puffs and a destroyed body leaves a ring', () => {
  const { feedback, body } = setup()
  body.shotsFired++
  feedback.update()
  assert.deepEqual(kinds(feedback), ['flash', 'smoke'])
  body.hitsTaken++
  feedback.update()
  assert.equal(kinds(feedback).at(-1), 'impact')
  body.alive = false
  feedback.update()
  assert.equal(kinds(feedback).at(-1), 'destruction')
})

test('what drives on the road raises dust behind it, and effects pass with the clock', () => {
  const { feedback, body, clock } = setup()
  body.vx = 3
  feedback.update()
  assert.deepEqual(kinds(feedback), ['dust'])
  assert.ok(feedback.effects[0].x < body.x * 10, 'behind it')
  clock.now = .1
  feedback.update()
  assert.equal(feedback.effects.length, 1, 'no new dust before its interval')
  body.vx = 0
  clock.now = 1
  feedback.update()
  assert.equal(feedback.effects.length, 0)
})
