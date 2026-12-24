import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { catalogData, listModels } from '../../../scripts/model-readiness.js'
import saved from '/data/modelReadiness.json' with { type: 'json' }

let models
before(async() => {
  models = await listModels()
})

test('a propeller named as the game finds it counts, though its file spells the name with dots', () => {
  const fw190 = models.find(model => model.file === 'aircraft/focke-wulf-fw-190/model.glb')
  assert.ok(!fw190.missing.includes('propeller'), fw190.missing.join(', '))
})

test('an enemy needs no turning tracks or wheels, but still its states and what it aims with', () => {
  const tracksOnly = models.find(model => model.missing.length && model.missing.every(part => part === 'tracks'))
  assert.equal(tracksOnly.enemyReady, true, tracksOnly.file)
  const noGun = models.find(model => model.role === 'casemate' && model.missing.includes('gun'))
  assert.equal(noGun.enemyReady, false, noGun.file)
})

test('the catalogue and Ratweek use the same Liberator model', async() => {
  const { description } = await import('/core3d/actor/aircraft/Liberator.js')
  const liberators = models.filter(model => model.id.startsWith('bombarder-b-24'))
  assert.deepEqual(liberators.map(model => model.id), ['bombarder-b-24'])
  const [lowpoly] = liberators
  assert.equal(lowpoly.file, description.model.file)
  assert.equal(lowpoly.role, 'player-aircraft')
})

test('the catalogue filters by the models as they are: npm run models has been run after the last change', () => {
  assert.deepEqual(saved, catalogData(models))
})
