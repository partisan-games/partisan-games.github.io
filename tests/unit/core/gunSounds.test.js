import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import { gunSound, gunSounds, playGunfire } from '/core/actor/gunSounds.js'
import * as weaponModels from '/core3d/actor/weaponModels.js'

const recorded = file => existsSync(`assets/sounds/${file}`)

test('one burst recording covers its rounds, starts the next burst and survives a skipped view update', () => {
  for (const reports of [4, gunSounds.burst.reports]) {
    let plays = 0
    const sound = { play: () => plays++ }
    for (let shots = 1; shots <= reports; shots++) playGunfire(sound, shots - 1, shots, reports)
    assert.equal(plays, 1)
    playGunfire(sound, reports, reports, reports)
    assert.equal(plays, 1, 'no sound without a new shot')
    playGunfire(sound, reports, reports + 2, reports)
    assert.equal(plays, 2, 'the next burst is heard even if its first frame was skipped')
  }
  let plays = 0
  const rifle = { play: () => plays++ }
  for (let shots = 1; shots <= 3; shots++) playGunfire(rifle, shots - 1, shots)
  assert.equal(plays, 3, 'a rifle still reports each round')
  playGunfire(undefined, 0, 1)
})

test('every weapon has the shot of its kind, and every recording of a shot exists', () => {
  for (const firearm of Object.keys(weaponStatistics))
    assert.ok(gunSound(firearm)?.shot, `${firearm} has a shot`)
  for (const sounds of Object.values(gunSounds))
    for (const file of [sounds.shot, sounds.own].filter(Boolean)) assert.ok(recorded(file), file)
})

test('a gun in 3D hands fires as its kind sounds in 2D', () => {
  const guns = Object.values(weaponModels).filter(gun => gun?.firearm && gun.attackSound)
  assert.ok(guns.length > 5)
  for (const gun of guns) assert.equal(gun.attackSound, gunSound(gun.firearm).shot, gun.firearm)
  for (const gun of [weaponModels.mosinNagant, weaponModels.luger, weaponModels.berthier])
    assert.ok(gun.attackSound, `${gun.firearm} has its own shot`)
})
