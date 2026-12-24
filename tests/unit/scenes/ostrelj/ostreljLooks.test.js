import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lookBook } from '/core3d/actor/looks/lookBook.js'
import { AnimationClip } from 'three'
import Fighters from '/scenes/ostrelj/Fighters.js'
import { figureOf, later } from '/scenes/ostrelj/men.js'
import { ostrelj, poses } from '/scenes/ostrelj/settings.js'

// two may wear the same, as there are so many of them (owner)
test('every man and woman at Oštrelj wears a look of the look book', () => {
  const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]
  for (const { character, woman, look } of men)
    if (look) assert.ok(lookBook[woman ?? character]?.looks.some(({ id }) => id === look), `${woman ?? character} ${look}`)
})

test('a man at Oštrelj makes his gesture, and salutes, for as long as its clip lasts, once the farewell\'s clips have come', () => {
  const { clips } = later.farewell
  const loaded = clips.map(state => new AnimationClip(state, 2.5, []))
  for (const [pose, { gesture }] of Object.entries(poses)) {
    const { animDict } = figureOf({ character: 'worker', look: 'smedja' }, pose)
    assert.ok(clips.every(state => !(state in animDict)) && !('special' in animDict), `${pose} loads none before the start`)
    const body = { pose, actions: {} }
    const model = { anim: { actions: {}, addAction(state, clip) {
      this.actions[state] = clip
    } } }
    const fighters = Object.assign(new Fighters({}), { models: new Map([[body, model]]),
      figures: new Map([[body, 'smedja']]), learned: { farewell: new Map([['smedja', loaded]]) } })
    fighters.teach(body, 'farewell')
    assert.equal(body.actions.salute, 2.5, pose)
    if (gesture) assert.equal(model.anim.actions.special.name, gesture, pose)
    if (gesture) assert.equal(body.actions.special, 2.5, pose)
  }
})

test('the women among the riders fire rifles, as the woman on the platform did before (owner)', async() => {
  const { figureOf } = await import('/scenes/ostrelj/men.js')
  const { ostrelj } = await import('/scenes/ostrelj/settings.js')
  const { rifle } = await import('/core3d/actor/weaponModels.js')
  const riders = ostrelj.riders.flat().filter(({ woman }) => woman)
  assert.ok(riders.length)
  for (const woman of riders) assert.equal(figureOf(woman).twoHandedWeapon.file, rifle.file)
})

test('everyone standing at the station holds his gun, as his standing clip holds one, until he puts it down to salute (owner)', () => {
  for (const man of [...ostrelj.escort, ...ostrelj.crowd].filter(({ pose = 'stand' }) => !poses[pose].rest))
    assert.ok(figureOf(man, man.pose).twoHandedWeapon, `${man.woman ?? man.character} ${man.look} (${man.pose})`)
})
