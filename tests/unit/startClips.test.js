import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { startClips } from '/core3d/loaders.js'

test('a clip cut to begin later starts with the pose it had there and lasts the rest; the others stay as they are', () => {
  const times = [0, 1, 2, 3]
  const throwClip = new THREE.AnimationClip('Toss Grenade', 3, [new THREE.NumberKeyframeTrack('hand.position[y]', times, [0, 10, 20, 30])])
  const idle = new THREE.AnimationClip('Idle', 3, [])
  const [cut, same] = startClips([throwClip, idle], { 'Toss Grenade': 1 })
  assert.equal(cut.name, 'Toss Grenade')
  assert.ok(Math.abs(cut.duration - 2) < 1e-9, `${cut.duration} s`)
  assert.equal(cut.tracks[0].values[0], 10, 'from the pose a second in')
  assert.equal(same, idle)
  assert.equal(throwClip.duration, 3, 'the loaded clip is not changed')
})
