import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blastDamage, durability, hits, bulletDamage, toughness } from '/core/gameplay/durability.js'
import Body from '/core/gameplay/bodies/Body.js'
import { firearmOf } from '/core/gameplay/Firearm.js'

const hitsToDestroy = (kind, hit) => {
  const body = new Body(toughness(kind))
  let count = 0
  while (body.alive && count < 1e4) {
    body.takeHit(hit.bullet ? bulletDamage(body, hit.damage) : hit.damage)
    count++
  }
  return body.alive ? Infinity : count
}

test('a rifle fells a soldier in one or two hits, takes a truck in a few magazines, and no tank', () => {
  assert.equal(hitsToDestroy('soldier', hits.rifle), 2)
  assert.ok(hitsToDestroy('truck', hits.rifle) <= 10)
  for (const tank of ['lightTank', 'mediumTank', 'heavyTank']) assert.equal(hitsToDestroy(tank, hits.rifle), Infinity, tank)
  assert.ok(hitsToDestroy('armoredCar', hits.machineGun) > 50, 'light armour holds off a machine gun long')
})

test('explosions destroy what bullets cannot, the heavier the fewer hits', () => {
  assert.equal(hitsToDestroy('lightTank', hits.grenade), 5, 'a stick grenade takes a fifth of a light tank')
  assert.equal(hitsToDestroy('lightTank', hits.shell37), 3)
  assert.equal(hitsToDestroy('lightTank', hits.shell75), 2)
  assert.ok(hitsToDestroy('heavyTank', hits.shell75) > hitsToDestroy('mediumTank', hits.shell75))
  assert.equal(hitsToDestroy('bunker', hits.shell75), 2, 'two tank shells break a bunker')
  assert.equal(hitsToDestroy('bunker', hits.bomb), 1)
})

test('every toughness is on one scale, a soldier 100, and a gun deals the damage of its type', () => {
  assert.equal(durability.soldier.health, 100)
  assert.ok(Object.values(durability).every(({ health, bullet }) => health > 0 && bullet >= 0 && bullet <= 1))
  assert.equal(firearmOf('kar98k').damage, hits.rifle.damage)
  assert.equal(firearmOf('mp40').damage, hits.submachineGun.damage)
  assert.equal(firearmOf('mg42').damage, hits.machineGun.damage)
  assert.equal(firearmOf('luger').damage, hits.pistol.damage)
})

test('a burst deals all its damage close by and less with the square of the distance farther off', () => {
  assert.equal(blastDamage(1500, 0, 10), 1500)
  assert.equal(blastDamage(1500, 10, 10), 1500)
  assert.equal(blastDamage(1500, 20, 10), 375)
  assert.ok(blastDamage(hits.bomb.damage, 12, 10) >= durability.fighter.health, 'a bomb near a fighter downs it')
  assert.ok(blastDamage(hits.bomb.damage, 12, 10) < durability.bomber.health, 'but not the queen of Vis, a bomber')
})
