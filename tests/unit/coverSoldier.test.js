import { test } from 'node:test'
import assert from 'node:assert/strict'
import FrontSoldier, { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import Body from '/core/gameplay/bodies/Body.js'
import { hits } from '/core/gameplay/durability.js'

const run = (body, seconds, dt = 1 / 30) => {
  for (let t = 0; t < seconds; t += dt) body.update(dt)
}

test('he runs to his cover and is safe behind it until he rises to fire', () => {
  const soldier = new FrontSoldier()
  soldier.moveTo({ x: 3, z: 4, cover: 1.2 })
  assert.equal(soldier.exposed, true, 'running in the open')
  run(soldier, 5 / frontSoldier.speed + .2)
  assert.equal(soldier.state, 'idle')
  assert.deepEqual([soldier.x, soldier.z], [3, 4])
  assert.equal(soldier.exposed, false)
  soldier.fireAt(new Body())
  assert.equal(soldier.exposed, true)
})

for (const [cover, kind] of [[{ cover: frontSoldier.crouch - .1 }, 'lower than the crouching man'], [{ cover: 1.2, overlooked: true }, 'the enemy looks over']])
  test(`a cover ${kind} does not hide him`, () => {
    const soldier = new FrontSoldier()
    soldier.moveTo({ x: 1, z: 0, ...cover })
    run(soldier, 1)
    assert.equal(soldier.inCover, true)
    assert.equal(soldier.exposed, true)
  })

test('he runs by the points of his route before he goes into cover at his goal', () => {
  const soldier = new FrontSoldier()
  soldier.moveTo({ x: 4, z: 4, cover: 1.2 }, [{ x: 4, z: 0 }])
  let offRoute = 0
  for (let t = 0; t < 8 / frontSoldier.speed + .2; t += 1 / 30) {
    soldier.update(1 / 30)
    // the first leg runs along z = 0, the second along x = 4
    offRoute = Math.max(offRoute, Math.min(Math.abs(soldier.z), Math.abs(soldier.x - 4)))
  }
  assert.ok(offRoute < 1e-9, `${offRoute} m off his route`)
  assert.deepEqual([soldier.x, soldier.z], [4, 4])
  assert.equal(soldier.inCover, true)
})

test('he aims before he fires, so the other side can shoot first, then each of his rounds hurts his target by its share of hits', () => {
  const soldier = new FrontSoldier(), target = new Body({ health: 100 })
  soldier.fireAt(target)
  run(soldier, frontSoldier.aimTime - .1)
  assert.equal(target.health.current, 100)
  run(soldier, 1.1)
  assert.equal(soldier.state, 'attack')
  const shots = Math.floor(1 / frontSoldier.shotInterval + 1e-9)
  const expected = 100 - shots * hits.rifle.damage * frontSoldier.hitShare
  assert.ok(Math.abs(target.health.current - expected) < 1e-6, `${target.health.current}`)
  soldier.ceaseFire()
  assert.equal(soldier.state, 'idle')
})

test('the farther his target, the less his burst hurts it, down to a quarter far off', () => {
  const harm = x => {
    const soldier = new FrontSoldier(), target = new Body({ x, health: 100 })
    soldier.fireAt(target)
    run(soldier, frontSoldier.aimTime + 1)
    return 100 - target.health.current
  }
  const near = harm(frontSoldier.falloff.near), far = harm(frontSoldier.falloff.far), beyond = harm(300)
  assert.ok(Math.abs(far / near - frontSoldier.falloff.least) < .01, `${near} ${far}`)
  assert.ok(Math.abs(beyond - far) < 1e-9)
  assert.ok(harm(70) < near && harm(70) > far)
})

test('he stops firing at a dead target, and a dead soldier fires at no one', () => {
  const soldier = new FrontSoldier(), target = new Body({ health: 1 })
  soldier.fireAt(target)
  run(soldier, frontSoldier.aimTime + .5)
  assert.equal(target.dead, true)
  assert.equal(soldier.state, 'idle')
  soldier.takeHit(soldier.health.maximum)
  soldier.fireAt(new Body())
  assert.equal(soldier.state, 'dead')
})

test('a soldier set to move leaves his cover at once, however he is sent on', () => {
  const soldier = new FrontSoldier()
  soldier.moveTo({ x: 1, z: 0, cover: 1.2 })
  for (let i = 0; i < 30 && soldier.state === 'move'; i++) soldier.update(.1)
  assert.equal(soldier.inCover, true)
  soldier.goal = { x: 0, z: 0 }
  soldier.setState('move')
  assert.equal(soldier.inCover, false)
})

test('on uneven ground a soldier keeps his feet on it as he runs', () => {
  const groundAt = x => x / 10
  const soldier = new FrontSoldier({ x: 0, z: 0, groundAt })
  assert.equal(soldier.y, frontSoldier.size.height / 2)
  soldier.moveTo({ x: 5, z: 0 })
  for (let i = 0; i < 90; i++) soldier.update(1 / 30)
  assert.ok(Math.abs(soldier.y - (groundAt(soldier.x) + frontSoldier.size.height / 2)) < 1e-9)
  assert.ok(soldier.x > 4)
})

test('drawn with a rifle he fires it once each few seconds, with a submachine gun in bursts', () => {
  const shots = firearm => {
    const soldier = new FrontSoldier({ firearm, aimTime: 0 })
    soldier.fireAt(new Body({ z: 10 }))
    run(soldier, 4)
    return soldier.shotsFired
  }
  assert.ok(shots('kar98k') <= 2, `a rifle: ${shots('kar98k')} shots in 4 s`)
  assert.ok(shots('mp40') > 20, `a submachine gun: ${shots('mp40')} shots in 4 s`)
})
