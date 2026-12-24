import { test } from 'node:test'
import assert from 'node:assert/strict'
import Character from '/core/gameplay/bodies/characters/Character.js'
import { saluting, salutingModels } from '/core3d/actor/characters/salute.js'

test('a saluting soldier has the salute among his clips, and only what asks for it loads it', () => {
  const model = { file: 'soldier/model.fbx', animDict: { idle: 'Rifle Idle' } }
  const description = { animDict: { idle: 'Rifle Idle' }, model }
  const soldier = saluting(description)
  assert.equal(soldier.animDict.salute, 'Salute')
  assert.equal(soldier.model.animDict.salute, 'Salute')
  assert.equal(description.animDict.salute, undefined, 'the soldier of a game stays as he was')
  const weapon = { file: 'rifle.glb' }
  assert.deepEqual(salutingModels([model, weapon], description), [soldier.model, weapon])
})

test('a salute is a gesture: it plays once and harms no one, even beside a target', () => {
  const target = new Character({ x: .5, health: 1 })
  const soldier = new Character({ actions: { salute: .5 }, targets: [target] })
  soldier.attack('salute')
  assert.equal(soldier.swing?.kind, 'salute')
  for (let i = 0; i < 30; i++) soldier.update(1 / 30)
  assert.equal(soldier.swing, null)
  assert.equal(target.alive, true)
})

test('a character with the salute among its clips salutes for as long as the clip lasts', async() => {
  const { AnimationClip } = await import('three')
  const { clipLengths } = await import('/core3d/actor/characters/CharacterModel.js')
  const actions = clipLengths([new AnimationClip('Salute', 2.4, [])], { salute: 'Salute' })
  const soldier = new Character({ actions })
  soldier.attack('salute')
  assert.equal(soldier.swing?.length, 2.4)
})
