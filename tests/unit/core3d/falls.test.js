import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import Animator from '/core3d/actor/Animator.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'

const clip = name => new THREE.AnimationClip(name, 1, [])
const animations = ['Walk', 'Fall A', 'Fall B', 'Knee Fall'].map(clip)
const animDict = { walk: 'Walk', dead: ['Fall A', 'Fall B'], crouchDead: ['Knee Fall'] }

test('each killed soldier plays a fall chosen for him alone among his falls', t => {
  const fallOf = draw => {
    t.mock.method(Math, 'random', () => draw)
    const anim = new Animator({ mesh: new THREE.Object3D(), animations, animDict })
    t.mock.restoreAll()
    return anim.actions.dead.getClip().name
  }
  assert.equal(fallOf(0), 'Fall A')
  assert.equal(fallOf(.99), 'Fall B')
})

test('one killed crouched falls from his knees, one killed standing from his feet', () => {
  const chosen = (crouched, actions = { dead: {}, crouchDead: {} }) =>
    CharacterModel.prototype.chooseClip.call({ body: { dead: true, crouched }, actions, clip: 'idle' })
  assert.equal(chosen(true), 'crouchDead')
  assert.equal(chosen(false), 'dead')
  assert.equal(chosen(true, { dead: {} }), 'dead', 'without a fall from the knees he falls from his feet')
})
