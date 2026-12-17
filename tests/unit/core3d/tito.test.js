import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import { commander, marshalLowpolyModule } from '/core3d/actor/derived/ww2/Tito.js'
import { models as capModels } from '/core3d/actor/derived/ww2/PartisanCap.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'

test('Tito as commander in 1942 stands bare-handed, in his commander\'s clothes, not the marshal\'s', () => {
  assert.ok(!commander.firearm && !commander.twoHandedWeapon && !commander.rightHandWeapon)
  assert.equal(commander.animDict.idle, bareHandClips.idle)
  assert.equal(commander.uniform.period, '1942')
  assert.notEqual(figureOf('tito', 'komandant').dress, figureOf('tito', 'marsal').dress)
})

test('what loads for Tito holds the partisan cap his commander\'s look puts on him', () => {
  assert.ok(capModels.every(model => marshalLowpolyModule.models.includes(model)))
})
