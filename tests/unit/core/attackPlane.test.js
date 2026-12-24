import { test } from 'node:test'
import assert from 'node:assert/strict'
import AttackPlane, { attackPlane, attackPlaneKinds } from '/core/gameplay/bodies/aircraft/AttackPlane.js'
import Body from '/core/gameplay/bodies/Body.js'
import GameClock from '/core/runtime/GameClock.js'
import { hits } from '/core/gameplay/durability.js'

/** An enemy plane seen from above at x 50, z 20, with a target below it, on its own clock. */
function planeAlone(kind = attackPlaneKinds.fighter, { canFire = () => true, damage } = {}) {
  const clock = new GameClock()
  const target = new Body({ x: 50, z: 60, size: { length: 15, height: 2, width: 12 }, states: { idle: {}, dead: {} } })
  const body = new AttackPlane({ kind, x: 50, z: 20, clock, targets: [target], canFire, damage, random: () => 0 })
  const live = seconds => {
    for (let i = 0; i < seconds * 60; i++) {
      clock.advance(1 / 60)
      body.update(1 / 60)
    }
  }
  return { body, target, clock, live }
}

test('it flies where it is put and holds fire until it is set to fire, then fires where it aims', () => {
  const { body, target, live } = planeAlone()
  body.aimAt(target)
  live(1)
  assert.equal(body.shotsFired, 0)
  body.setState('attack')
  live(1 / 60)
  assert.equal(body.shotsFired, 1)
  const [round] = body.bullets.projectiles
  assert.ok(round.vz > 0 && Math.abs(round.vx) < 1e-9, 'down at the target')
  assert.ok(Math.abs(Math.hypot(round.vx, round.vz) - attackPlane.bulletSpeed) < 1e-9)
  live(.5)
  assert.equal(body.shotsFired, 1, 'not again before its reload')
  live(2)
  assert.equal(target.hitsTaken, 1)
})

test('a game sets how much each of its bullets takes, a machine-gun round by default', () => {
  for (const damage of [undefined, 4]) {
    const { body, target, live } = planeAlone(attackPlaneKinds.fighter, { damage })
    body.aimAt(target)
    body.setState('attack')
    live(1)
    assert.equal(target.health.current, target.health.maximum - (damage ?? hits.machineGun.damage))
  }
})

test('it fires only while it may, and a shot down plane not at all', () => {
  let may = false
  const { body, target, live } = planeAlone(attackPlaneKinds.fighter, { canFire: () => may })
  assert.equal(body.aimAt(target), false)
  body.setState('attack')
  live(1)
  assert.equal(body.shotsFired, 0)
  may = true
  body.setState('dead')
  live(1)
  assert.equal(body.shotsFired, 0)
})

test('a plane starts smoking at 60% health, the queen is the toughest, and a fighter falls to a bomb', () => {
  const heavy = planeAlone(attackPlaneKinds.heavy).body
  const { maximum } = heavy.health
  const smokeHealth = maximum * .6
  heavy.takeHit(maximum - smokeHealth - 1)
  assert.equal(heavy.burning, false)
  heavy.takeHit(1)
  assert.equal(heavy.burning, true)
  heavy.takeHit(smokeHealth)
  assert.equal(heavy.dead, true)
  assert.ok(attackPlaneKinds.boss.health > attackPlaneKinds.heavy.health && attackPlaneKinds.heavy.health > attackPlaneKinds.fighter.health)
  const fighter = planeAlone().body
  fighter.takeHit(hits.bomb.damage)
  assert.equal(fighter.dead, true)
})

test('shot down, it flies on straight ahead at its speed', () => {
  const { body, live } = planeAlone()
  body.face(0)
  body.setState('dead')
  live(1)
  assert.ok(Math.abs(body.x - (50 + attackPlaneKinds.fighter.speed)) < 1e-6)
  assert.equal(body.z, 20)
})

test('the boss keeps its nose down and fires every barrel from its nose and its wings in turn', () => {
  const { body, target } = planeAlone(attackPlaneKinds.boss)
  body.face(0)
  assert.equal(body.yaw, -Math.PI / 2)
  const guns = [0, 1, 2].map(() => body.nextGun().x - body.x)
  attackPlaneKinds.boss.guns.forEach((share, i) => assert.ok(Math.abs(guns[i] - share * body.size.width) < 1e-9, 'its guns sit across its span'))
  body.aimAt(target)
  body.shoot()
  assert.equal(body.bullets.projectiles.length, attackPlaneKinds.boss.fire.spread.length)
})
