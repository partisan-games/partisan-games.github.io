import { test } from 'node:test'
import assert from 'node:assert/strict'
import withClips, { fighterClips, guardClips, infantryClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import { description as germanSoldier, grenadier } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import { description as naziOfficer } from '/core3d/actor/derived/ww2/NaziOfficer.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { mg42, rifle } from '/core3d/actor/weaponModels.js'
import { falls } from '/core3d/actor/characters/falls.js'
import { misfits } from '/core3d/actor/characters/clipHands.js'
import { mira } from '/core3d/actor/derived/ww2/PartisanWomen.js'

test('shared infantry clips keep weapons, hits and crouched falls, and never overwrite a burst-specific stance', () => {
  const originals = [germanSoldier, armedWith(germanSoldier, mg42), mira.description, armedWith(mira.description, rifle)]
  const dictionaries = originals.map(({ animDict }) => structuredClone(animDict))
  for (const [index, original] of originals.entries()) {
    const shared = infantryClips(original)
    assert.deepEqual(shared.model.animDict, shared.animDict)
    assert.deepEqual(shared.animDict.hit, original.animDict.hit)
    assert.deepEqual(shared.animDict.crouchDead, original.animDict.crouchDead)
    assert.deepEqual(shared.animDict.dead, falls.standing)
    assert.equal(shared.animDict.run, 'Rifle Run')
    assert.equal(shared.twoHandedWeapon, original.twoHandedWeapon)
    assert.equal(shared.animDict.attack, original.animDict.attack)
    assert.deepEqual(misfits(shared), [])
    assert.deepEqual(original.animDict, dictionaries[index], 'catalogue descriptions remain untouched')
  }
  assert.equal(infantryClips(mira.description).animDict.idle, 'Woman Idle')
  assert.equal(infantryClips(armedWith(mira.description, rifle)).animDict.idle, 'Rifle Idle')
  assert.equal(infantryClips(naziOfficer), naziOfficer, 'pistols do not acquire rifle clips')
  assert.ok(!('run' in infantryClips(withClips(germanSoldier, ['idle'])).animDict), 'no unused states added')
})

test('camp guards load one upright run and standing falls, while catalogue soldiers keep their own clips', async() => {
  const { soldiers } = await import('/scenes/crveni-krst/Main.js')
  assert.deepEqual([...new Set(soldiers.map(soldier => soldier.model.animDict.run))], ['Rifle Run'])
  for (const soldier of soldiers) {
    assert.deepEqual(soldier.model.animDict.dead, falls.standing)
    assert.ok(!('crouchDead' in soldier.model.animDict), 'standing patrols load no kneeling falls')
    assert.deepEqual(misfits(soldier), [])
  }
  assert.equal(germanSoldier.animDict.run, 'Rifle Run Aim')
})

test('a game loads and plays only the clips it uses, and characters of one model with the same clips load it once', () => {
  const guard = withClips(naziOfficer, guardClips)
  assert.deepEqual(Object.keys(guard.animDict).sort(), Object.keys(naziOfficer.animDict).filter(name => guardClips.includes(name)).sort())
  assert.ok(!('special' in guard.model.animDict), 'the officer yells in no fight, so his yell is not loaded')
  assert.equal(guard.model.file, naziOfficer.model.file)
  assert.equal(naziOfficer.animDict.special, 'Yelling', 'the full description is unchanged')

  const rifleman = withClips(grenadier, [...fighterClips, 'throw'])
  assert.equal(rifleman.model.animDict.throw, 'Toss Grenade')
  assert.deepEqual(rifleman.model.clipStarts, grenadier.model.clipStarts, 'the throw keeps its cut')
  assert.equal(rifleman.model.animDict.crouchAttack, 'Fire Rifle Crouch', 'he fires crouched behind cover')

  const models = modelsOf([guard, withClips(naziOfficer, guardClips), withClips(germanSoldier, guardClips)])
  assert.equal(models.filter(model => model === naziOfficer.rightHandWeapon).length, 1, 'a weapon once')
  assert.equal(new Set(models.map(model => JSON.stringify(model))).size, models.length - 1, 'the two officers share one model')
})
