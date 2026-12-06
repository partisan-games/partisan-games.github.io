import { test } from 'node:test'
import assert from 'node:assert/strict'
import { variants } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { AnimationClip } from 'three'
import OstreljScene, { figureOf, later, ostrelj, poses } from '/scenes/ostrelj/Main.js'

// two may wear the same, as there are so many of them (owner)
test('every man at Oštrelj wears a look of the partisans', () => {
  const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]
  for (const { look } of men) if (look) assert.ok(Object.hasOwn(variants, look), look)
})

test('a man at Oštrelj makes his gesture, and salutes, for as long as its clip lasts, once the farewell\'s clips have come', () => {
  const { clips } = later.farewell
  const loaded = clips.map(state => new AnimationClip(state, 2.5, []))
  for (const [pose, { gesture }] of Object.entries(poses)) {
    const { animDict } = figureOf({ look: 'smedja' }, pose)
    assert.ok(clips.every(state => !(state in animDict)) && !('special' in animDict), `${pose} loads none before the start`)
    const body = { pose, actions: {} }
    const model = { anim: { actions: {}, addAction(state, clip) {
      this.actions[state] = clip
    } } }
    const scene = Object.assign(Object.create(OstreljScene.prototype), { models: new Map([[body, model]]),
      figures: new Map([[body, 'smedja']]), learned: { farewell: new Map([['smedja', loaded]]) } })
    scene.teach(body, 'farewell')
    assert.equal(body.actions.salute, 2.5, pose)
    if (gesture) assert.equal(model.anim.actions.special.name, gesture, pose)
    if (gesture) assert.equal(body.actions.special, 2.5, pose)
  }
})
