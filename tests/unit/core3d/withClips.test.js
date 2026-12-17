import { test } from 'node:test'
import assert from 'node:assert/strict'
import withClips, { fighterClips, guardClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import { description as germanSoldier, grenadier } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import { description as naziOfficer } from '/core3d/actor/derived/ww2/NaziOfficer.js'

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
