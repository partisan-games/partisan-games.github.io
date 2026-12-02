import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { firstKickOf } from '/core3d/actor/characters/burstClip.js'
import { sourceOf, withMadeClips } from '/core3d/actor/characters/madeClips.js'
import { aimedAnimations, shotMoments } from '/core3d/actor/characters/CharacterModel.js'
import { firearmOf } from '/core/gameplay/Firearm.js'

const burstName = 'Machine Gun Burst'

const stance = async(name = 'Machine Gun Idle') => {
  const file = await readFile(`assets/models/character/soldier/animations/${name}.fbx`)
  const [clip] = new FBXLoader().parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '').animations
  return Object.assign(clip, { name })
}

test('a standing machine gun burst is the stance shaken back and forth by the recoil, firing at its first kick in a loop', async() => {
  assert.equal(sourceOf(burstName), 'Machine Gun Idle', 'it loads the stance it is made of')
  const clips = withMadeClips([await stance()], ['Machine Gun Idle', burstName])
  const burst = clips.find(clip => clip.name === burstName)
  const value = (name, time) => burst.tracks.find(each => each.name.endsWith(name)).createInterpolant().evaluate(time)
  const angle = (name, time) => new THREE.Quaternion().fromArray(value(`${name}.quaternion`, time))
  const kick = name => angle(name, .033).angleTo(angle(name, 0))
  // the arms give to the recoil and the body a little, back along the gun, then come forward against it
  assert.ok(kick('RightArm') > 0 && kick('LeftForeArm') > 0)
  assert.ok(angle('RightArm', .1).angleTo(angle('RightArm', 0)) < 1e-6)
  const hips = time => value('Hips.position', time)[2]
  assert.ok(hips(.033) < hips(0) && hips(.066) > hips(0))
  // the back bends above the hips, the neck nods the head
  assert.ok(kick('Spine2') > 0 && kick('Neck') > 0)
  // no hold in the aim, which would pause each loop
  const animDict = { attack: burstName }
  assert.equal(aimedAnimations(clips, animDict).find(clip => clip.name === burstName), burst)
  assert.equal(shotMoments(clips, animDict).attack, firstKickOf(burstName), 'its first shot at its first kick')
})

test('Mira fires her MP40 by her stance shaken at each shot, as long as a pull of its trigger lasts', async() => {
  const name = 'Woman Idle Burst'
  assert.equal(sourceOf(name), 'Woman Idle')
  const burst = withMadeClips([await stance('Woman Idle')], ['Woman Idle', name]).find(clip => clip.name === name)
  const angle = time => new THREE.Quaternion().fromArray(burst.tracks.find(each => each.name.endsWith('RightArm.quaternion'))
    .createInterpolant().evaluate(time))
  assert.ok(angle(firstKickOf(name)).angleTo(angle(0)) > 0, 'her arms give to the kick')
  const firearm = firearmOf('mp40')
  assert.ok(Math.abs(burst.duration / firearm.repeat - 6) < 1e-6, `a kick at each of six shots: ${burst.duration}`)
})

test('a machine gunner crouches aiming as he fires crouched, held still at its first frame', async() => {
  const name = 'Crouch Aim'
  assert.equal(sourceOf(name), 'Crouch Rapid Fire', 'it loads the clip it is made of')
  const fire = await stance('Crouch Rapid Fire')
  const still = withMadeClips([fire], [name]).find(clip => clip.name === name)
  const hand = clip => time => new THREE.Quaternion().fromArray(clip.tracks.find(each => each.name.endsWith('RightHand.quaternion'))
    .createInterpolant().evaluate(time))
  assert.ok(hand(still)(.5).angleTo(hand(fire)(0)) < 1e-6, 'it aims as the burst starts, and does not move')
})
