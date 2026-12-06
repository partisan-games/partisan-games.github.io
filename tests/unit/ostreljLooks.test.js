import { test } from 'node:test'
import assert from 'node:assert/strict'
import { variants } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { AnimationClip } from 'three'
import { clipLengths } from '/core3d/actor/characters/CharacterModel.js'
import { figureOf, ostrelj, poses } from '/scenes/ostrelj/Main.js'

// two may wear the same, as there are so many of them (owner)
test('every man at Oštrelj wears a look of the partisans', () => {
  const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]
  for (const { look } of men) if (look) assert.ok(Object.hasOwn(variants, look), look)
})

test('a man at Oštrelj makes his gesture, and salutes, for as long as its clip lasts', () => {
  for (const [pose, { gesture }] of Object.entries(poses)) {
    const { animDict } = figureOf({ look: 'osnovna' }, pose)
    const clips = [...new Set(Object.values(animDict))].map(name => new AnimationClip(name, 2.5, []))
    const lengths = clipLengths(clips, animDict)
    assert.equal(lengths.salute, 2.5, pose)
    if (gesture) assert.equal(lengths.special, 2.5, pose)
  }
})
