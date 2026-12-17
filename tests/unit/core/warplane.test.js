import { test } from 'node:test'
import assert from 'node:assert/strict'
import GameClock from '/core/runtime/GameClock.js'
import Warplane, { warplane, ordnance } from '/core/gameplay/bodies/aircraft/Warplane.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import Tower, { tower } from '/core/gameplay/bodies/buildings/Tower.js'
import WarplaneKeys from '/core/gameplay/controllers/WarplaneKeys.js'
import Interceptor, { interceptor } from '/core/gameplay/bodies/aircraft/Interceptor.js'
import GunTurrets, { gunTurrets } from '/core/gameplay/bodies/aircraft/GunTurrets.js'
import { durability } from '/core/gameplay/durability.js'
import { firstHit } from '/core/gameplay/bodies/projectiles/hits.js'

const near = (actual, expected, within = 1e-6) => assert.ok(Math.abs(actual - expected) <= within, `${actual} is not ${expected}`)

/** Flies a plane `seconds` at `fps`, the clock running with it. */
const fly = (plane, clock, seconds, fps = 30) => {
  for (let i = 0; i < Math.round(seconds * fps); i++) {
    clock.advance(1 / fps)
    plane.update(1 / fps)
  }
}

test('a warplane moves across and up as far at 30, 60 and 120 frames a second, and stays inside its limit', () => {
  const across = [30, 60, 120].map(fps => {
    const clock = new GameClock(), plane = new Warplane({ clock, limit: 100 })
    plane.steer({ across: 1, climb: 1 })
    fly(plane, clock, 1, fps)
    plane.steer()
    fly(plane, clock, .5, fps)
    return [plane.x, plane.y]
  })
  for (const [x, y] of across.slice(1)) {
    // the lean it drifts by is taken up frame by frame, so the frame rates part by a little, under 1 %
    near(x, across[0][0], .3)
    near(y, across[0][1], 1e-6)
  }
  const clock = new GameClock(), plane = new Warplane({ clock, limit: 10 })
  plane.steer({ across: -1 })
  fly(plane, clock, 6)
  assert.equal(plane.x, -10)
  assert.ok(plane.roll === 0 || Math.abs(plane.roll) < .01, 'at the limit it stops and levels its wings')
})

test('steered across, it first banks the way it is told and only then drifts the way it leans, slowly as a bomber', () => {
  const clock = new GameClock(), plane = new Warplane({ clock, limit: 1000 })
  plane.steer({ across: 1 })
  fly(plane, clock, .3)
  assert.ok(plane.roll < -.1, `it banks right: ${plane.roll}`)
  assert.ok(plane.velocity.x / plane.speed < -plane.roll / warplane.maxRoll, `its drift lags its lean: ${plane.velocity.x}`)
  fly(plane, clock, 2)
  assert.ok(plane.roll < -warplane.maxRoll * .9, `it leans all the way: ${plane.roll}`)
  assert.ok(plane.velocity.x > plane.speed * .8, `and drifts right: ${plane.velocity.x}`)
})

test('keys drop a bomb, and the next only after its reload of game time; it falls on a building and destroys it', () => {
  const clock = new GameClock()
  // a building below, where the bombs fall from 29 m up as the world here stands still
  const target = new Building({ x: 0, y: 5, z: 0, size: { length: 30, height: 10, width: 30 } })
  const plane = new Warplane({ clock, targets: [target], height: 29 })
  const keys = new WarplaneKeys(plane, { keyboard: { pressed: { Enter: true } } }, { bombKey: 'Enter' })
  keys.update()
  keys.update()
  assert.equal(plane.bombsDropped, 1)
  fly(plane, clock, warplane.reload + 1 / 30)
  keys.update()
  assert.equal(plane.bombsDropped, 2)
  fly(plane, clock, 1.5)
  assert.ok(target.dead, 'one bomb destroys a building')
  assert.ok(plane.bombs.projectiles.some(bomb => bomb.bursts > 0))
})

test('a bomb dropped now strikes the ground the aim shows, ahead of the plane as that ground comes at it, and nothing beyond it', () => {
  for (const [beyond, struck] of [[0, true], [30, false]]) {
    const clock = new GameClock(), plane = new Warplane({ clock, groundAt: () => 2 })
    const { x, z } = plane.aim()
    assert.ok(z < plane.z - 50, `the aim is well ahead of the plane: ${z}`)
    const target = new Building({ x, y: 4, z: z - beyond, size: { length: 8, height: 4, width: 8 } })
    plane.targets.push(target)
    plane.dropBomb()
    // the world moves past the plane, as in the game
    for (let i = 0; i < 90; i++) {
      clock.advance(1 / 30)
      target.z += plane.speed / 30
      plane.update(1 / 30)
    }
    assert.equal(target.dead, struck, beyond ? 'ground beyond the aim is missed' : 'the aimed ground is hit')
  }
})

test('armed with rockets, it fires them ahead and down to the ground its aim shows', () => {
  for (const [beyond, struck] of [[0, true], [30, false]]) {
    const clock = new GameClock(), plane = new Warplane({ clock, groundAt: () => 2, ordnance: ordnance.rocket })
    const { x, z } = plane.aim()
    assert.ok(z < plane.z - 50, `the aim is well ahead of the plane: ${z}`)
    const target = new Building({ x, y: 4, z: z - beyond, size: { length: 8, height: 4, width: 8 } })
    plane.targets.push(target)
    plane.dropBomb()
    const [rocket] = plane.bombs.projectiles
    // the world moves past the plane, as in the game
    for (let i = 0; i < 90; i++) {
      clock.advance(1 / 30)
      target.z += plane.speed / 30
      plane.update(1 / 30)
      if (i === 14) assert.ok(rocket.z < plane.z - 10, `the rocket flies ahead of the plane: ${rocket.z}`)
    }
    assert.equal(target.dead, struck, beyond ? 'ground beyond the aim is missed' : 'the aimed ground is hit')
  }
})

test('a bomb that misses bursts on the ground', () => {
  const clock = new GameClock(), plane = new Warplane({ clock, groundAt: () => 2 })
  plane.dropBomb()
  fly(plane, clock, 3)
  const [bomb] = plane.bombs.projectiles
  assert.equal(bomb.bursts, 1)
  assert.equal(bomb.y, 2)
})

test('a landed warplane slows down the same at 30 and at 60 frames a second', () => {
  const speeds = [30, 60].map(fps => {
    // from 29 m up it touches down on the same frame at either rate, then rolls on the ground
    const clock = new GameClock(), plane = new Warplane({ clock, height: 29 })
    plane.setState('land')
    fly(plane, clock, 3, fps)
    return plane.speed
  })
  near(speeds[1], speeds[0], 1e-6)
  assert.ok(speeds[0] < warplane.speed)
})

test('a destroyed warplane settles on elevated ground and cannot resume flight', () => {
  const clock = new GameClock(), plane = new Warplane({ clock, groundAt: () => 6 })
  plane.setState('dead')
  fly(plane, clock, 18)
  plane.setState('move')
  assert.equal(plane.state, 'dead')
  assert.equal(plane.speed, 0)
  assert.equal(plane.airborne, false)
  near(plane.y, 6 + plane.size.height * 2 / 3)
  assert.equal(plane.dropBomb(), false)
})

test('a tower fires at a target in range every interval of game time, and its rounds hit', () => {
  const clock = new GameClock()
  const plane = new Warplane({ clock, y: 29, z: -100 })
  const gun = new Tower({ clock, targets: [plane], size: { length: 6, height: 18, width: 6 }, y: 9 })
  for (let i = 0; i < 60; i++) {
    clock.advance(1 / 30)
    gun.update(1 / 30)
  }
  assert.equal(gun.shotsFired, Math.floor(2 / tower.interval))
  assert.ok(plane.hitsTaken > 0, 'its rounds reach the plane')
  const far = new Warplane({ clock, z: -1000 })
  const idle = new Tower({ clock, targets: [far], size: { length: 6, height: 18, width: 6 } })
  idle.update(1)
  assert.equal(idle.shotsFired, 0, 'out of range it holds fire')
})

/** Plays `bodies` together for `seconds` at 30 frames a second, the clock running with them. */
const play = (clock, bodies, seconds) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) {
    clock.advance(1 / 30)
    for (const body of bodies) body.update(1 / 30)
  }
}

test('an enemy fighter makes pass after pass at the bomber, firing when it has it in its sights', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  // every round it fires goes where it aims, so whether a burst hits does not hang on chance
  const fighter = new Interceptor({ target: bomber, clock, x: 20, y: bomber.y + 10, z: -200, random: () => 0 })
  const distances = [], states = new Set()
  for (let i = 0; i < 30 * 20; i++) {
    play(clock, [bomber, fighter], 1 / 30)
    distances.push(fighter.distance)
    states.add(fighter.state)
  }
  assert.ok(Math.min(...distances) < interceptor.breakAway + 5, 'it closes in')
  assert.deepEqual([...states].sort(), ['attack', 'extend'], 'it breaks away and comes round again')
  assert.ok(fighter.shotsFired > 0 && bomber.hitsTaken > 0, 'its bursts hit the bomber')
  assert.ok(fighter.y > interceptor.floor - 5, `it keeps above the ground: ${fighter.y}`)
})

test('a fighter whose rounds all go wide misses a bomber that swings side to side, as it does a steady one', () => {
  // a repeatable draw of misses, one that hit when a miss allowed only for the bomber's speed across at the shot
  let seed = 7
  const random = () => {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }
  const clock = new GameClock(), bomber = new Warplane({ clock, size: { length: 10, height: 3, width: 12 } })
  const fighter = new Interceptor({ target: bomber, clock, x: 20, y: bomber.y + 10, z: -200, hitShare: 0, random })
  for (let second = 0; second < 30; second++) {
    bomber.steer({ across: second % 2 ? 1 : -1 })
    play(clock, [bomber, fighter], 1)
  }
  assert.ok(fighter.shotsFired > 0, 'it fires')
  assert.equal(bomber.hitsTaken, 0)
})

test('a fighter told to pull away, as the catalogue does, flies on and comes round again', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  const fighter = new Interceptor({ target: bomber, clock, y: bomber.y, z: -100 })
  fighter.setState('extend')
  play(clock, [bomber, fighter], 10)
  assert.equal(fighter.state, 'attack')
})

test('a fighter set to fly on holds its fire, wings level; set to land, it glides down and rolls to a stop for good', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  const fighter = new Interceptor({ target: bomber, clock, groundAt: () => 2, x: -60, y: 40, z: -80 })
  fighter.setState('move')
  play(clock, [fighter], 3)
  assert.equal(fighter.shotsFired, 0)
  assert.ok(Math.abs(fighter.roll) < .01 && Math.abs(fighter.pitch) < .01)
  fighter.setState('land')
  play(clock, [fighter], 30)
  assert.equal(fighter.airborne, false)
  assert.equal(fighter.speed, 0)
  near(fighter.y, 2 + fighter.size.height / 2)
  fighter.setState('attack')
  assert.equal(fighter.state, 'land')
})

test('a fighter shot down falls to the ground and lies there', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  const fighter = new Interceptor({ target: bomber, clock, groundAt: () => 3, y: 40, z: -100 })
  fighter.takeHit(durability.fighter.health)
  play(clock, [fighter], 5)
  assert.equal(fighter.airborne, false)
  near(fighter.y, 3 + fighter.size.height / 2)
  const shots = fighter.shotsFired
  play(clock, [fighter], 1)
  assert.equal(fighter.shotsFired, shots, 'a wreck does not fire')
})

test('the bomber\'s guns fire only while held, lead a crossing fighter and shoot it down', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  // a fighter crossing ahead of the bomber, not turning, so only a lead can meet it
  const fighter = new Interceptor({ target: bomber, clock, x: -60, y: bomber.y, z: -80 })
  fighter.setState('extend')
  fighter.goal = { x: 1000, y: bomber.y, z: -80 }
  const guns = new GunTurrets({ plane: bomber, targets: [fighter], clock })
  const keys = new WarplaneKeys(bomber, { attack: false }, { guns })
  keys.update()
  play(clock, [fighter, guns], .5)
  assert.equal(guns.shotsFired, 0, 'they hold their fire until the player fires')
  keys.input.attack = true
  keys.update()
  play(clock, [fighter, guns], 3)
  assert.ok(guns.shotsFired > 0)
  assert.ok(fighter.dead, `the lead brings it down: ${fighter.health.current}`)
})

test('with no fighter in range, the held guns fire straight ahead of the bomber', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  const guns = new GunTurrets({ plane: bomber, clock })
  guns.firing = true
  guns.update(1 / 30)
  assert.equal(guns.shotsFired, 1)
  const [round] = guns.rounds.projectiles
  near(round.yaw, bomber.yaw)
  near(round.pitch, 0)
})

test('the turret facing a target fires at it from its muzzle: the nose ahead, the top turret above, the tail behind', async() => {
  const { description: { turrets } } = await import('/core3d/actor/aircraft/Liberator.js')
  for (const [ahead, above, turret] of [[40, 0, 0], [0, 30, 1], [-40, 0, 2]]) {
    const clock = new GameClock(), bomber = new Warplane({ clock })
    const target = new Interceptor({ target: bomber, clock, ...bomber.ahead(ahead, above) })
    const guns = new GunTurrets({ plane: bomber, targets: [target], clock, turrets })
    play(clock, [guns], 2)
    guns.firing = true
    guns.update(1 / 30)
    const { start } = guns.rounds.projectiles[0].path
    const muzzle = bomber.ahead(turrets[turret].ahead * bomber.size.length, turrets[turret].above * bomber.size.height)
    assert.ok(Math.hypot(start.x - muzzle.x, start.y - muzzle.y, start.z - muzzle.z) < 1e-9, `turret ${turret}`)
  }
})

test('the guns swing toward a fighter that comes in range at their traverse, not at once', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  // abeam of the bomber, a quarter turn from where its guns point at first
  const fighter = new Interceptor({ target: bomber, clock, x: bomber.x + 80, y: bomber.y, z: bomber.z })
  const guns = new GunTurrets({ plane: bomber, targets: [fighter], clock })
  guns.firing = true
  guns.update(1 / 30)
  const [round] = guns.rounds.projectiles
  near(Math.abs(round.yaw - bomber.yaw), gunTurrets.traverse / 30, 1e-3)
})

test('the guns aim only at a living fighter within their range', () => {
  const clock = new GameClock(), bomber = new Warplane({ clock })
  const far = new Interceptor({ target: bomber, clock, z: -gunTurrets.range - 50 })
  const guns = new GunTurrets({ plane: bomber, targets: [far], clock })
  assert.equal(guns.target, null)
  far.z = -50
  assert.equal(guns.target, far)
  far.takeHit(durability.fighter.health)
  assert.equal(guns.target, null)
})

test('a bomb leaves the plane at its launch height, low in the fuselage of its model', () => {
  const plane = new Warplane({ clock: new GameClock(), height: 20, launchHeight: .3 })
  assert.equal(plane.dropBomb(), true)
  const [bomb] = plane.bombs.projectiles.filter(round => round.active)
  assert.deepEqual([bomb.x, bomb.y, bomb.z], [plane.x, 20.3, plane.z])
})

test('a bomber flies, lasts, fires and hits as its model does', () => {
  const clock = new GameClock(), performance = { speed: 1.2, health: 300, firepower: 2, bombRate: 2 }
  const plane = new Warplane({ clock, performance })
  assert.equal(plane.speed, warplane.speed * 1.2)
  assert.equal(plane.health.maximum, 300)
  assert.equal(plane.dropBomb(), true)
  fly(plane, clock, warplane.reload / 2 + 1 / 30)
  assert.equal(plane.dropBomb(), true, 'twice the bomb rate, half the wait')
  const guns = new GunTurrets({ plane, clock })
  guns.firing = true
  guns.update(1 / 30)
  const [round] = guns.rounds.projectiles
  assert.ok(round.damage >= gunTurrets.damage.min * 2, `twice the firepower: ${round.damage}`)
})

test('a warplane is hit along its fuselage and across its wings, not turned a quarter round', () => {
  // as wide across the wings as a B-24, longer across than along
  const plane = new Warplane({ size: { length: 20, height: 5, width: 33 }, clock: new GameClock() })
  const struck = (x, z) => Boolean(firstHit({ start: { x, y: plane.y + 20, z }, end: { x, y: plane.y - 20, z } }, [plane]))
  assert.ok(struck(15, 0), 'out on a wing')
  assert.ok(!struck(0, 15), 'ahead of its nose')
})

test('the aim glides with the plane\'s height, not in jumps of a fast rocket\'s flight between two looks', () => {
  const fast = { ...ordnance.rocket, speed: 400, dive: Math.PI / 4, life: 2 }
  const plane = new Warplane({ clock: new GameClock(), groundAt: () => 0, ordnance: fast })
  const aims = [60, 60.25, 60.5, 60.75, 61].map(height => {
    plane.y = height
    return plane.aim().z
  })
  // a rocket at 45° strikes as much farther ahead as the plane is higher, here a quarter of a metre a look
  aims.slice(1).forEach((z, i) => assert.ok(Math.abs(aims[i] - z - .25 * (1 + plane.speed / (400 * Math.SQRT1_2))) < .05,
    `from ${aims[i]} to ${z}`))
})
